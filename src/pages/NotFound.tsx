import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Page Not Found | Psalm 23:5 Coffee";
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);

    return () => {
      document.title = previousTitle;
    };
  }, [location.pathname]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-6">
      <div className="text-center max-w-md">
        <p className="text-secondary-foreground font-medium tracking-widest uppercase text-sm mb-3">
          404
        </p>
        <h1 className="mb-4 text-4xl font-heading font-semibold text-foreground text-balance">
          This page could not be found.
        </h1>
        <p className="mb-8 text-base text-muted-foreground text-pretty">
          Check the web address or return to the Psalm 23:5 Coffee homepage.
        </p>
        <Link to="/" className="btn-primary">
          Return to Home
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
