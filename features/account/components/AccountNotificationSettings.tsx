'use client';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { AccountNotificationSettingsState } from '@/features/account/types/account-settings.types';

const ROWS: {
  key: keyof AccountNotificationSettingsState;
  label: string;
  description: string;
}[] = [
  {
    key: 'systemNotifications',
    label: 'Sistem bildirimleri',
    description: 'Hesap ve güvenlik ile ilgili bildirimler.',
  },
  {
    key: 'favoriteNotifications',
    label: 'Favori bildirimleri',
    description: 'Favori ilan güncellemeleri.',
  },
  {
    key: 'emailNotifications',
    label: 'E-posta bildirimleri',
    description: 'Önemli güncellemeler e-posta ile gönderilir.',
  },
  {
    key: 'smsNotifications',
    label: 'SMS bildirimleri',
    description: 'Kritik uyarılar SMS ile iletilir.',
  },
];

const COMMERCIAL_ROWS: {
  key: 'commercialEmailNotifications' | 'commercialSmsNotifications';
  label: string;
  description: string;
}[] = [
  {
    key: 'commercialEmailNotifications',
    label: 'E-posta ile ticari ileti ve fırsat bülteni',
    description: 'Yeni iş fikirleri, yatırım fırsatları, kampanyalar ve haftalık bültenler.',
  },
  {
    key: 'commercialSmsNotifications',
    label: 'SMS ile ticari ileti ve anlık fırsatlar',
    description: 'Öne çıkan acil yatırım, ortaklık ve devir duyuruları.',
  },
];

export function AccountNotificationSettings({
  value,
  onChange,
}: {
  value: AccountNotificationSettingsState;
  onChange: (next: AccountNotificationSettingsState) => void;
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/90 sm:p-6 transition-all">
      <h2 className="font-display text-lg font-semibold text-foreground">
        Bildirim Ayarları
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Hesap ve işlem bildirim tercihlerinizi yönetin.
      </p>

      <div className="mt-5 space-y-4">
        {ROWS.map((row) => (
          <div
            key={row.key}
            className="flex items-start justify-between gap-4 rounded-xl border border-sky-200/70 bg-sky-50/40 p-4 dark:border-sky-800/40 dark:bg-sky-950/20"
          >
            <div className="min-w-0 space-y-1">
              <Label htmlFor={`notif-${row.key}`} className="text-sm font-medium">
                {row.label}
              </Label>
              <p className="text-sm text-muted-foreground">{row.description}</p>
            </div>
            <Switch
              id={`notif-${row.key}`}
              checked={value[row.key]}
              onCheckedChange={(checked) =>
                onChange({ ...value, [row.key]: checked === true })
              }
            />
          </div>
        ))}
      </div>

      {/* Ticari Elektronik İleti & İzinli Pazarlama (ETK & İYS Uyumlu) */}
      <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-base font-semibold text-foreground">
            Ticari Elektronik İleti ve İzinli Pazarlama (İYS)
          </h3>
          <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            ETK ve İYS Uyumlu
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun ve İYS mevzuatı uyarınca, dilediğiniz zaman hiçbir gerekçe göstermeksizin ticari ileti alımını durdurabilir veya tercihlerinizi güncelleyebilirsiniz.
        </p>

        <div className="mt-4 space-y-4">
          {COMMERCIAL_ROWS.map((row) => (
            <div
              key={row.key}
              className="flex items-start justify-between gap-4 rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4 dark:border-emerald-800/40 dark:bg-emerald-950/20"
            >
              <div className="min-w-0 space-y-1">
                <Label htmlFor={`notif-${row.key}`} className="text-sm font-medium">
                  {row.label}
                </Label>
                <p className="text-sm text-muted-foreground">{row.description}</p>
              </div>
              <Switch
                id={`notif-${row.key}`}
                checked={value[row.key] ?? false}
                onCheckedChange={(checked) =>
                  onChange({ ...value, [row.key]: checked === true })
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
