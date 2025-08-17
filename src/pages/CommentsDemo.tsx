import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { CommentsSection } from "@/components/comments/CommentsSection";

export default function CommentsDemo() {
  // Demo URL for comments
  const demoUrl = new URL("https://example.com/demo-article");

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center space-x-4">
            <Link to="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Comments System Demo</h1>
              <p className="text-muted-foreground">
                Demonstration of the Nostr-based commenting system
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5" />
                <span>Sample Article</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose max-w-none">
                <h2>The Future of Decentralized Academic Publishing</h2>
                <p>
                  This is a sample article demonstrating how the comments system works. 
                  The comments below are powered by Nostr and provide a decentralized 
                  way for readers to engage with content.
                </p>
                <p>
                  Key benefits of this approach include:
                </p>
                <ul>
                  <li>Censorship resistance</li>
                  <li>User ownership of data</li>
                  <li>Cross-platform compatibility</li>
                  <li>No central authority required</li>
                </ul>
                <p>
                  You can comment on this article using your Nostr identity, and your 
                  comments will be preserved on the Nostr network.
                </p>
              </div>
            </CardContent>
          </Card>

          <CommentsSection
            root={demoUrl}
            title="Discussion"
            emptyStateMessage="Start the conversation"
            emptyStateSubtitle="Share your thoughts about decentralized academic publishing"
          />
        </div>
      </div>
    </div>
  );
}