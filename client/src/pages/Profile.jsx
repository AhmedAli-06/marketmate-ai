import PageHeader from '../components/ui/PageHeader.jsx';
import BusinessForm from '../components/BusinessForm.jsx';

export default function Profile() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Settings"
        title="Business profile"
        description="Manage your business details, tone of voice, active channels, and brand identity."
      />
      <BusinessForm mode="profile" />
    </div>
  );
}
