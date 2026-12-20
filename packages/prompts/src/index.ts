/**
 * Prompt facade. The package intentionally reuses Clack instead of
 * reimplementing terminal input, cancellation, validation and focus logic.
 */
export {
  intro,
  outro,
  note,
  log,
  cancel,
  isCancel,
  text,
  multiline,
  password,
  confirm,
  date,
  select,
  selectKey,
  multiselect,
  autocomplete,
  group,
  groupMultiselect,
  path,
  spinner,
  progress,
  tasks,
  taskLog,
  stream,
  box,
  limitOptions,
  updateSettings
} from "@clack/prompts";

import { cancel, confirm, isCancel } from "@clack/prompts";

/** Fail closed for destructive operations: cancellation always means `false`. */
export async function confirmDestructiveAction(message: string): Promise<boolean> {
  const answer = await confirm({ message, initialValue: false });
  if (isCancel(answer)) {
    cancel("Operation cancelled.");
    return false;
  }
  return answer;
}
