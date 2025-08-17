import { useSeoMeta } from '@unhead/react';
import { LoginArea } from "@/components/auth/LoginArea";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { AcademicDashboard } from "@/components/academic/AcademicDashboard";

const Index = () => {
  const { user } = useCurrentUser();

  useSeoMeta({
    title: 'NARK Academic Repository - Decentralized Academic Content Preservation',
    description: 'NARK (NOSTR Academic Repository Kit) - A specialized NOSTR relay for long-term preservation of academic content, scholarly communications, and research data.',
  });

  if (user) {
    return <AcademicDashboard />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight">
              NARK Academic Repository
            </h1>
            <p className="text-xl text-muted-foreground">
              Decentralized Academic Content Preservation on Nostr
            </p>
          </div>

          <div className="space-y-6">
            <div className="text-left space-y-4 bg-muted/50 p-6 rounded-lg">
              <h2 className="text-lg font-semibold">About NARK</h2>
              <p className="text-sm text-muted-foreground">
                NARK (NOSTR Academic Repository Kit) Archival is a specialized NOSTR relay designed for
                long-term preservation of academic content. It provides a permanent, decentralized storage
                solution for scholarly communications, research data, and academic discourse on the NOSTR protocol.
              </p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Publish and preserve academic papers</li>
                <li>• Create collaborative research notes</li>
                <li>• Decentralized commenting system</li>
                <li>• Nostr-based identity management</li>
                <li>• Censorship-resistant academic discourse</li>
              </ul>
            </div>

            <p className="text-muted-foreground">
              Get started by logging in with your Nostr account to access the academic repository.
            </p>

            <LoginArea className="max-w-60 mx-auto" />
          </div>

          <div className="pt-8 text-sm text-muted-foreground">
            <p>
              Vibed with{" "}
              <a
                href="https://soapbox.pub/mkstack"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground transition-colors"
              >
                MKStack
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
