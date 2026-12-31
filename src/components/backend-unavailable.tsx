export function BackendUnavailable({ feature }: { feature: string }) {
  return (
    <div className="backend-unavailable" role="status">
      <span className="eyebrow">NEXORA DIGITAL TECHNOLOGY</span>
      <h2>{feature} is not available yet.</h2>
      <p>This service needs a connected Nexora database and authentication provider. Please try again after setup is complete.</p>
    </div>
  );
}
