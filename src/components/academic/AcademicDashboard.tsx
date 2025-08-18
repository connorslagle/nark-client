import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { BookOpen, FileText, Plus, Archive, Settings, MessageSquare, Rss } from 'lucide-react';
import { LoginArea } from '@/components/auth/LoginArea';
import { RelaySelector } from '@/components/RelaySelector';
import { Link } from 'react-router-dom';
import { AcademicPaperForm } from './AcademicPaperForm';
import { ResearchNoteForm } from './ResearchNoteForm';
import { ResearchFeed } from './ResearchFeed';

export function AcademicDashboard() {
  const [activeForm, setActiveForm] = useState<string | null>(null);

  const handleFormClose = () => {
    setActiveForm(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Archive className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">NARK Academic Repository</h1>
              </div>
              <Badge variant="secondary">Archival</Badge>
            </div>
            <div className="flex items-center space-x-4">
              <RelaySelector />
              <Link to="/profile">
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Profile
                </Button>
              </Link>
              <LoginArea className="max-w-48" />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="feed" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="feed">Research Feed</TabsTrigger>
            <TabsTrigger value="papers">Academic Papers</TabsTrigger>
            <TabsTrigger value="notes">Research Notes</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Rss className="h-5 w-5" />
                <h2 className="text-2xl font-bold">Research Feed</h2>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  onClick={() => setActiveForm('paper')}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span>Publish Paper</span>
                </Button>
                <Button
                  onClick={() => setActiveForm('note')}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span>Add Note</span>
                </Button>
              </div>
            </div>
            <ResearchFeed limit={10} />
          </TabsContent>

          <TabsContent value="papers" className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <h2 className="text-2xl font-bold">Academic Papers</h2>
              </div>
              <Button
                onClick={() => setActiveForm('paper')}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Publish Paper</span>
              </Button>
            </div>
            <div className="space-y-4">
              <Card className="border-dashed">
                <CardContent className="py-12 px-8 text-center">
                  <div className="max-w-sm mx-auto space-y-6">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">No papers published yet</h3>
                      <p className="text-muted-foreground">
                        Start by publishing your first academic paper to the repository.
                      </p>
                    </div>
                    <Button onClick={() => setActiveForm('paper')}>
                      <Plus className="h-4 w-4 mr-2" />
                      Publish Your First Paper
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="notes" className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <h2 className="text-2xl font-bold">Research Notes</h2>
              </div>
              <Button
                onClick={() => setActiveForm('note')}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Note</span>
              </Button>
            </div>
            <div className="space-y-4">
              <Card className="border-dashed">
                <CardContent className="py-12 px-8 text-center">
                  <div className="max-w-sm mx-auto space-y-6">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">No research notes yet</h3>
                      <p className="text-muted-foreground">
                        Document your research progress and observations.
                      </p>
                    </div>
                    <Button onClick={() => setActiveForm('note')}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Your First Note
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="features" className="space-y-6">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <h2 className="text-2xl font-bold">Platform Features</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5" />
                    <span>Comments System</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    Decentralized commenting system powered by Nostr. Engage in academic
                    discussions with censorship resistance and user data ownership.
                  </p>
                  <Link to="/comments-demo">
                    <Button className="w-full">
                      View Demo
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Settings className="h-5 w-5" />
                    <span>Profile Management</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    Manage your academic profile with Nostr identity. Update your information,
                    research interests, and academic credentials.
                  </p>
                  <Link to="/profile">
                    <Button variant="outline" className="w-full">
                      Edit Profile
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

        </Tabs>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Academic Papers</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">
                Peer-reviewed publications
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Research Notes</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">
                Collaborative research
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Forms */}
      {activeForm === 'paper' && (
        <AcademicPaperForm onClose={handleFormClose} />
      )}
      {activeForm === 'note' && (
        <ResearchNoteForm onClose={handleFormClose} />
      )}

    </div>
  );
}