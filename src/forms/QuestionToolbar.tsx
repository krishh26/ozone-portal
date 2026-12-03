import {
  AddQuestionIcon,
  ImageIcon,
  ImportIcon,
  SectionIcon,
  TitleBlockIcon,
  VideoIcon,
} from "./gformIcons";

interface QuestionToolbarProps {
  onAddQuestion: () => void;
  onAddTitle: () => void;
  onAddSection: () => void;
}

export function QuestionToolbar({ onAddQuestion, onAddTitle, onAddSection }: QuestionToolbarProps) {
  return (
    <aside className="gform-toolbar" aria-label="Question tools">
      <button type="button" title="Add question" aria-label="Add question" onClick={onAddQuestion}>
        <AddQuestionIcon />
      </button>
      <button type="button" title="Import questions is not available yet" aria-label="Import questions" disabled>
        <ImportIcon />
      </button>
      <button type="button" title="Add title and description" aria-label="Add title and description" onClick={onAddTitle}>
        <TitleBlockIcon />
      </button>
      <button type="button" title="Add image is not available yet" aria-label="Add image" disabled>
        <ImageIcon />
      </button>
      <button type="button" title="Add video is not available yet" aria-label="Add video" disabled>
        <VideoIcon />
      </button>
      <button type="button" title="Add section" aria-label="Add section" onClick={onAddSection}>
        <SectionIcon />
      </button>
    </aside>
  );
}
