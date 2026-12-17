import { Clock, LucideIcon, Mail, Phone } from 'lucide-react';
import { ReactNode } from 'react';
import PanelPage from '../../components/panel/PanelPage';

function Card({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="card p-6">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
      <h2 className="mt-4 font-bold text-ink-1000">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-ink-700">{children}</div>
    </section>
  );
}

export default function RecyclerSupport() {
  return (
    <PanelPage title="Help & Support" subtitle="Questions about an order, your prices or your account? Get in touch.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card icon={Mail} title="Email us">
          <a href="mailto:support@recyclemydevice.co.uk" className="panel-link break-words text-base">
            support@recyclemydevice.co.uk
          </a>
          <p className="mt-1">We reply within 24 hours. Please include the order number if it’s about an order.</p>
        </Card>
        <Card icon={Phone} title="Call us">
          <a href="tel:03301234567" className="panel-link text-base">
            0330 123 4567
          </a>
          <p className="mt-1">Monday to Friday, 9am to 6pm</p>
        </Card>
        <Card icon={Clock} title="Opening hours">
          <dl className="space-y-1">
            {[
              ['Monday to Friday', '9am to 6pm'],
              ['Saturday', '10am to 4pm'],
              ['Sunday and bank holidays', 'Closed'],
            ].map(([days, hours]) => (
              <div key={days} className="flex justify-between gap-4">
                <dt>{days}</dt>
                <dd className="font-medium text-ink-1000">{hours}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </PanelPage>
  );
}
