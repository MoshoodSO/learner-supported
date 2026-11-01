import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Props {
  name: string;
  code: string;
  cls: string;
  gender: string;
  className?: string;
}

/** Clickable private student name; the dialog shows the student's details. */
export function StudentDetail({ name, code, cls, gender, className }: Props) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={`underline decoration-dotted underline-offset-2 hover:text-foreground ${className ?? ""}`}>
          {name}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Student details</DialogTitle>
          <DialogDescription>
            Only teachers, VP Academics and the programme admin can see the name. Everyone else sees the case code only.
          </DialogDescription>
        </DialogHeader>
        <dl className="grid gap-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Name</dt><dd className="font-medium">{name}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Student code</dt><dd className="font-medium">{code}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Class</dt><dd className="font-medium">{cls}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Gender</dt><dd className="font-medium">{gender}</dd></div>
        </dl>
      </DialogContent>
    </Dialog>
  );
}
