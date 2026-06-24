import { HistoryPageClient } from '@/components/admin/HistoryPageClient';

export default function SystemHistoryPage() {
  return (
    <div className="p-8">
      <HistoryPageClient type="System" title="System History" />
    </div>
  );
}
