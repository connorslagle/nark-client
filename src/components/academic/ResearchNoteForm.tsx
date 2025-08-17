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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Plus, Upload } from 'lucide-react';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { useUploadFile } from '@/hooks/useUploadFile';
import { useToast } from '@/hooks/useToast';

const researchNoteSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  category: z.string().min(1, 'Category is required'),
  methodology: z.string().optional(),
  hypothesis: z.string().optional(),
  findings: z.string().optional(),
  references: z.string().optional(),
});

type ResearchNoteData = z.infer<typeof researchNoteSchema>;

interface ResearchNoteFormProps {
  onClose: () => void;
}

export function ResearchNoteForm({ onClose }: ResearchNoteFormProps) {
  const [keywords, setKeywords] = useState<string[]>([]);
  const [currentKeyword, setCurrentKeyword] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; url: string }>>([]);

  const { mutate: createEvent, isPending: isPublishing } = useNostrPublish();
  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();
  const { toast } = useToast();

  const form = useForm<ResearchNoteData>({
    resolver: zodResolver(researchNoteSchema),
    defaultValues: {
      title: '',
      content: '',
      category: '',
      methodology: '',
      hypothesis: '',
      findings: '',
      references: '',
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

  const onSubmit = (data: ResearchNoteData) => {
    // Create research note event (kind 34007)
    const tags = [
      ['d', `note-${Date.now()}`], // Unique identifier
      ['title', data.title],
      ['category', data.category],
      ['t', 'research-note'],
      ['t', 'research'],
      ['t', data.category.toLowerCase()],
      ['alt', `Research note: ${data.title}`],
    ];

    // Add keywords as tags
    keywords.forEach(keyword => {
      tags.push(['t', keyword.toLowerCase()]);
    });

    // Add optional metadata
    if (data.methodology) tags.push(['methodology', data.methodology]);
    if (data.hypothesis) tags.push(['hypothesis', data.hypothesis]);

    // Add file attachments
    uploadedFiles.forEach(file => {
      tags.push(['r', file.url, file.name]);
    });

    // Create markdown content with structured sections
    let content = `# ${data.title}\n\n`;
    content += `**Category:** ${data.category}\n\n`;

    if (data.hypothesis) {
      content += `## Hypothesis\n\n${data.hypothesis}\n\n`;
    }

    if (data.methodology) {
      content += `## Methodology\n\n${data.methodology}\n\n`;
    }

    content += `## Notes\n\n${data.content}\n\n`;

    if (data.findings) {
      content += `## Findings\n\n${data.findings}\n\n`;
    }

    if (keywords.length > 0) {
      content += `**Keywords:** ${keywords.join(', ')}\n\n`;
    }

    if (data.references) {
      content += `## References\n\n${data.references}\n\n`;
    }

    // Add file references
    if (uploadedFiles.length > 0) {
      content += `## Attachments\n\n`;
      uploadedFiles.forEach(file => {
        content += `- [${file.name}](${file.url})\n`;
      });
    }

    createEvent({
      kind: 34007, // Research Note
      content,
      tags,
    });

    toast({
      title: "Research note published",
      description: "Your research note has been published to the academic repository.",
    });

    onClose();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Research Note</DialogTitle>
          <DialogDescription>
            Document your research progress, observations, and findings for collaborative academic work.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                {...form.register('title')}
                placeholder="Enter research note title"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="category">Category *</Label>
              <Select onValueChange={(value) => form.setValue('category', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="experiment">Experiment</SelectItem>
                  <SelectItem value="observation">Observation</SelectItem>
                  <SelectItem value="analysis">Analysis</SelectItem>
                  <SelectItem value="literature-review">Literature Review</SelectItem>
                  <SelectItem value="methodology">Methodology</SelectItem>
                  <SelectItem value="hypothesis">Hypothesis</SelectItem>
                  <SelectItem value="data-collection">Data Collection</SelectItem>
                  <SelectItem value="preliminary-results">Preliminary Results</SelectItem>
                  <SelectItem value="discussion">Discussion</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.category && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.category.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="hypothesis">Hypothesis (Optional)</Label>
            <Textarea
              id="hypothesis"
              {...form.register('hypothesis')}
              placeholder="State your research hypothesis"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="methodology">Methodology (Optional)</Label>
            <Textarea
              id="methodology"
              {...form.register('methodology')}
              placeholder="Describe your research methodology"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="content">Research Notes *</Label>
            <Textarea
              id="content"
              {...form.register('content')}
              placeholder="Enter your research notes, observations, and thoughts (Markdown supported)"
              rows={8}
            />
            {form.formState.errors.content && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.content.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="findings">Findings (Optional)</Label>
            <Textarea
              id="findings"
              {...form.register('findings')}
              placeholder="Document any findings or results"
              rows={4}
            />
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
            <Label htmlFor="references">References (Optional)</Label>
            <Textarea
              id="references"
              {...form.register('references')}
              placeholder="List relevant references and citations"
              rows={3}
            />
          </div>

          <div>
            <Label>File Attachments</Label>
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4">
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                accept=".pdf,.doc,.docx,.txt,.md,.csv,.xlsx,.png,.jpg,.jpeg"
              />
              <label
                htmlFor="file-upload"
                className="flex flex-col items-center justify-center cursor-pointer"
              >
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">
                  Click to upload files (Documents, Images, Data files)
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
              {isPublishing ? 'Publishing...' : 'Publish Note'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}