import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Upload } from 'lucide-react';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useUploadFile } from '@/hooks/useUploadFile';
import { useToast } from '@/hooks/useToast';

const academicPaperSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  abstract: z.string().min(1, 'Abstract is required'),
  content: z.string().min(1, 'Content is required'),
  authors: z.string().min(1, 'Authors are required'),
  keywords: z.string(),
  doi: z.string().optional(),
  journal: z.string().optional(),
  volume: z.string().optional(),
  issue: z.string().optional(),
  pages: z.string().optional(),
  year: z.string().optional(),
  license: z.string().optional(),
});

type AcademicPaperData = z.infer<typeof academicPaperSchema>;

interface AcademicPaperFormProps {
  onClose: () => void;
}

export function AcademicPaperForm({ onClose }: AcademicPaperFormProps) {
  const [keywords, setKeywords] = useState<string[]>([]);
  const [currentKeyword, setCurrentKeyword] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; url: string }>>([]);

  const { mutate: createEvent, isPending: isPublishing } = useNostrPublish();
  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();
  const { toast } = useToast();

  const form = useForm<AcademicPaperData>({
    resolver: zodResolver(academicPaperSchema),
    defaultValues: {
      title: '',
      abstract: '',
      content: '',
      authors: '',
      keywords: '',
      doi: '',
      journal: '',
      volume: '',
      issue: '',
      pages: '',
      year: new Date().getFullYear().toString(),
      license: 'CC BY 4.0',
    },
  });

  const addKeyword = () => {
    if (currentKeyword.trim() && !keywords.includes(currentKeyword.trim())) {
      setKeywords([...keywords, currentKeyword.trim()]);
      setCurrentKeyword('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter(k => k !== keyword));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const [[_, url]] = await uploadFile(file);
      setUploadedFiles([...uploadedFiles, { name: file.name, url }]);
      toast({
        title: "File uploaded",
        description: `${file.name} has been uploaded successfully.`,
      });
    } catch {
      toast({
        title: "Upload failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onSubmit = (data: AcademicPaperData) => {
    // Create academic paper event (kind 38057)
    const tags = [
      ['d', `paper-${Date.now()}`], // Unique identifier
      ['title', data.title],
      ['abstract', data.abstract],
      ['authors', data.authors],
      ['t', 'academic-paper'],
      ['t', 'research'],
      ['alt', `Academic paper: ${data.title}`],
    ];

    // Add keywords as tags
    keywords.forEach(keyword => {
      tags.push(['t', keyword.toLowerCase()]);
    });

    // Add optional metadata
    if (data.doi) tags.push(['doi', data.doi]);
    if (data.journal) tags.push(['journal', data.journal]);
    if (data.volume) tags.push(['volume', data.volume]);
    if (data.issue) tags.push(['issue', data.issue]);
    if (data.pages) tags.push(['pages', data.pages]);
    if (data.year) tags.push(['published_at', new Date(`${data.year}-01-01`).getTime().toString()]);
    if (data.license) tags.push(['license', data.license]);

    // Add file attachments
    uploadedFiles.forEach(file => {
      tags.push(['r', file.url, file.name]);
    });

    // Create markdown content with metadata
    let content = `# ${data.title}\n\n`;
    content += `**Authors:** ${data.authors}\n\n`;
    if (data.journal) content += `**Journal:** ${data.journal}\n`;
    if (data.volume) content += `**Volume:** ${data.volume}\n`;
    if (data.issue) content += `**Issue:** ${data.issue}\n`;
    if (data.pages) content += `**Pages:** ${data.pages}\n`;
    if (data.year) content += `**Year:** ${data.year}\n`;
    if (data.doi) content += `**DOI:** ${data.doi}\n`;
    if (data.license) content += `**License:** ${data.license}\n`;
    content += `\n## Abstract\n\n${data.abstract}\n\n`;
    if (keywords.length > 0) {
      content += `**Keywords:** ${keywords.join(', ')}\n\n`;
    }
    content += `## Content\n\n${data.content}`;

    // Add file references
    if (uploadedFiles.length > 0) {
      content += `\n\n## Attachments\n\n`;
      uploadedFiles.forEach(file => {
        content += `- [${file.name}](${file.url})\n`;
      });
    }

    createEvent({
      kind: 38057, // Academic Paper
      content,
      tags,
    });

    toast({
      title: "Academic paper published",
      description: "Your paper has been published to the academic repository.",
    });

    onClose();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Publish Academic Paper</DialogTitle>
          <DialogDescription>
            Submit your academic paper to the NARK archival repository for permanent preservation.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                {...form.register('title')}
                placeholder="Enter paper title"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="authors">Authors *</Label>
              <Input
                id="authors"
                {...form.register('authors')}
                placeholder="e.g., John Doe, Jane Smith, et al."
              />
              {form.formState.errors.authors && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.authors.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="journal">Journal</Label>
              <Input
                id="journal"
                {...form.register('journal')}
                placeholder="Journal name"
              />
            </div>

            <div>
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                {...form.register('year')}
                placeholder="Publication year"
              />
            </div>

            <div>
              <Label htmlFor="volume">Volume</Label>
              <Input
                id="volume"
                {...form.register('volume')}
                placeholder="Volume number"
              />
            </div>

            <div>
              <Label htmlFor="issue">Issue</Label>
              <Input
                id="issue"
                {...form.register('issue')}
                placeholder="Issue number"
              />
            </div>

            <div>
              <Label htmlFor="pages">Pages</Label>
              <Input
                id="pages"
                {...form.register('pages')}
                placeholder="e.g., 123-145"
              />
            </div>

            <div>
              <Label htmlFor="doi">DOI</Label>
              <Input
                id="doi"
                {...form.register('doi')}
                placeholder="e.g., 10.1000/182"
              />
            </div>

            <div>
              <Label htmlFor="license">License</Label>
              <Input
                id="license"
                {...form.register('license')}
                placeholder="e.g., CC BY 4.0"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="abstract">Abstract *</Label>
            <Textarea
              id="abstract"
              {...form.register('abstract')}
              placeholder="Enter paper abstract"
              rows={4}
            />
            {form.formState.errors.abstract && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.abstract.message}</p>
            )}
          </div>

          <div>
            <Label>Keywords</Label>
            <div className="flex space-x-2 mb-2">
              <Input
                value={currentKeyword}
                onChange={(e) => setCurrentKeyword(e.target.value)}
                placeholder="Add keyword"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
              />
              <Button type="button" onClick={addKeyword} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword) => (
                <Badge key={keyword} variant="secondary" className="flex items-center space-x-1">
                  <span>{keyword}</span>
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => removeKeyword(keyword)}
                  />
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="content">Content *</Label>
            <Textarea
              id="content"
              {...form.register('content')}
              placeholder="Enter paper content (Markdown supported)"
              rows={12}
            />
            {form.formState.errors.content && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.content.message}</p>
            )}
          </div>

          <div>
            <Label>File Attachments</Label>
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4">
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                accept=".pdf,.doc,.docx,.txt,.md"
              />
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center cursor-pointer"
              >
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">
                  Click to upload files (PDF, DOC, TXT, MD)
                </span>
              </label>
            </div>
            {uploadedFiles.length > 0 && (
              <div className="mt-2 space-y-1">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="text-sm text-muted-foreground">
                    📎 {file.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPublishing || isUploading}>
              {isPublishing ? 'Publishing...' : 'Publish Paper'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}