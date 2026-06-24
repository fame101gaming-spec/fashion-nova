import { HistoryPageClient } from '@/components/admin/HistoryPageClient';

export default function LoginHistoryPage() {
  return (
    <div className="p-8">
      <HistoryPageClient type="Login" title="Login History" />
    </div>
  );
}
