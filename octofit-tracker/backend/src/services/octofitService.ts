import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  const input = _input as { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown };
  const userId = typeof input?.userId === 'string' ? input.userId : '';
  const teamId = typeof input?.teamId === 'string' ? input.teamId : '';
  const type = typeof input?.type === 'string' ? input.type.trim() : '';
  const minutes = typeof input?.minutes === 'number' ? input.minutes : Number.NaN;

  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw httpError(400, 'A valid userId and teamId are required');
  }
  if (!type || !Number.isFinite(minutes) || minutes < 1) {
    throw httpError(400, 'A valid activity type and minutes are required');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) throw httpError(404, 'User or team not found');

  return Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  const input = _input as { name?: unknown; mascot?: unknown; members?: unknown };
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  if (!name) throw httpError(400, 'Team name is required');
  const mascot = typeof input?.mascot === 'string' ? input.mascot.trim() : '';
  const memberIds = Array.isArray(input?.members)
    ? input.members.filter((member): member is string => typeof member === 'string')
    : [];
  if (memberIds.some((memberId) => !mongoose.isValidObjectId(memberId))) {
    throw httpError(400, 'Team members must be valid user IDs');
  }

  const team = await Team.create({ name, mascot, members: memberIds });
  if (memberIds.length) {
    await User.updateMany({ _id: { $in: memberIds } }, { $set: { team: team._id } });
  }
  return team;
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);
  const teams = await Team.find({ _id: { $in: totals.map((entry) => entry._id) } }).lean();
  const teamNames = new Map(teams.map((team) => [team._id.toString(), team.name]));
  return totals
    .map((entry) => ({
      teamName: teamNames.get(entry._id.toString()) ?? 'Unknown team',
      totalPoints: entry.totalPoints,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(_userEmail: string) {
  const user = await User.findOne({ email: _userEmail.trim().toLowerCase() }).lean();
  if (!user) throw httpError(404, 'User not found');

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityFocus = recentActivity?.type === 'strength'
    ? 'strength'
    : ['run', 'cycle', 'walk'].includes(recentActivity?.type ?? '')
      ? 'endurance'
      : user.fitnessGoal;
  const focus = activityFocus || user.fitnessGoal;
  const suggestions = await Workout.find({ focus }).limit(1).lean();
  return suggestions.map((workout) => ({
    ...workout,
    reason: recentActivity
      ? `Matches your recent ${recentActivity.type} activity and ${focus} goal`
      : `Matches your ${focus} fitness goal`,
  }));
}

export { User };
