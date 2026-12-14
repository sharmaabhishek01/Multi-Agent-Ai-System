import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="That page doesn't exist"
      action={
        <Button as={Link} to="/">
          Back to the planner
        </Button>
      }
    >
      The link may be old or mistyped.
    </EmptyState>
  );
}
