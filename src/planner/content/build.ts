import type { Basis, KNode, Priority, Who } from '../types';
import { CHECKED, type SourceId } from './sources';

const BASIS: Record<Priority, Basis> = { essential: 'official', recommended: 'official', conditional: 'case', medical: 'confirm' };

type Opts = Partial<Omit<KNode, 'id' | 'title' | 'who' | 'priority' | 'explain' | 'children' | 'sources'>> & {
  explain: string | string[];
  src?: SourceId[];
};

/** Tạo một node kiến thức; basis suy ra từ mức ưu tiên nếu không ghi rõ. */
export function k(id: string, title: string, who: Who, priority: Priority, o: Opts, children?: KNode[]): KNode {
  const { explain, src, ...rest } = o;
  return {
    id, title, who, priority,
    basis: BASIS[priority],
    evidence: 'guideline',
    verified: CHECKED,
    explain: Array.isArray(explain) ? explain : [explain],
    sources: src ?? [],
    alert: priority === 'medical' || undefined,
    ...rest,
    children,
  };
}
