type Props = { title: string; description: string; alert?: string; empty?: string };
export function CapabilityCard({ title, description, alert, empty }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {alert
          ? <p role="alert">Error: {alert}</p>
          : <p role="status">{empty ?? 'Loading...'}</p>}
      </div>
    </section>
  );
}
