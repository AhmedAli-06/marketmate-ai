import { Link } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState.jsx';
import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-xl items-center px-4">
      <EmptyState
        className="w-full"
        title="That page moved"
        description="The link you followed does not exist anymore. Head back to your dashboard to keep going."
        action={
          <Button as={Link} to="/dashboard">
            Back to dashboard
          </Button>
        }
      />
    </div>
  );
}
