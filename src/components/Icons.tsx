import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function IconBase(props: IconProps) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...props} />;
}

export function BellIcon(props: IconProps) {
  return <IconBase {...props}><path d="M18 9a6 6 0 0 0-12 0c0 7-2 7-2 8h16c0-1-2-1-2-8" /><path d="M10 21h4" /></IconBase>;
}

export function SlidersIcon(props: IconProps) {
  return <IconBase {...props}><path d="M4 7h10" /><path d="M18 7h2" /><path d="M14 5v4" /><path d="M4 17h2" /><path d="M10 17h10" /><path d="M8 15v4" /></IconBase>;
}

export function SunIcon(props: IconProps) {
  return <IconBase {...props}><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" /></IconBase>;
}

export function MoonIcon(props: IconProps) {
  return <IconBase {...props}><path d="M20.1 14.9A7.8 7.8 0 0 1 9.1 3.9 8.2 8.2 0 1 0 20.1 14.9Z" /></IconBase>;
}

export function PlusIcon(props: IconProps) {
  return <IconBase {...props}><path d="M12 5v14" /><path d="M5 12h14" /></IconBase>;
}

export function CardIcon(props: IconProps) {
  return <IconBase {...props}><rect x="4" y="6" width="16" height="12" rx="3" /><path d="M4 10h16" /></IconBase>;
}

export function AdjustIcon(props: IconProps) {
  return <IconBase {...props}><path d="M7 5v14" /><path d="M17 5v14" /><path d="M4 9h6" /><path d="M14 15h6" /></IconBase>;
}

export function TransferIcon(props: IconProps) {
  return <IconBase {...props}><path d="M7 7h12l-3-3" /><path d="M17 17H5l3 3" /></IconBase>;
}

export function HomeIcon(props: IconProps) {
  return <IconBase {...props}><path d="M5 11 12 5l7 6" /><path d="M7 10v9h10v-9" /></IconBase>;
}

export function WalletIcon(props: IconProps) {
  return <IconBase {...props}><path d="M4 7h15a2 2 0 0 1 2 2v9H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12" /><path d="M17 13h2" /></IconBase>;
}

export function TargetIcon(props: IconProps) {
  return <IconBase {...props}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></IconBase>;
}

export function TrendIcon(props: IconProps) {
  return <IconBase {...props}><path d="m4 16 5-5 4 4 7-8" /><path d="M14 7h6v6" /></IconBase>;
}

export function SettingsIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9.67 4.14a2.34 2.34 0 0 1 4.66 0 2.34 2.34 0 0 0 3.32 1.91 2.34 2.34 0 0 1 2.33 4.04 2.34 2.34 0 0 0 0 3.82 2.34 2.34 0 0 1-2.33 4.04 2.34 2.34 0 0 0-3.32 1.91 2.34 2.34 0 0 1-4.66 0 2.34 2.34 0 0 0-3.32-1.91 2.34 2.34 0 0 1-2.33-4.04 2.34 2.34 0 0 0 0-3.82 2.34 2.34 0 0 1 2.33-4.04 2.34 2.34 0 0 0 3.32-1.91Z" />
      <circle cx="12" cy="12" r="2.75" />
    </IconBase>
  );
}

export function UserIcon(props: IconProps) {
  return <IconBase {...props}><circle cx="12" cy="8" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></IconBase>;
}

export function UploadIcon(props: IconProps) {
  return <IconBase {...props}><path d="M12 15V4" /><path d="m7 9 5-5 5 5" /><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" /></IconBase>;
}

export function TrashIcon(props: IconProps) {
  return <IconBase {...props}><path d="M4 7h16" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M6 7l1 13h10l1-13" /><path d="M9 7V4h6v3" /></IconBase>;
}

export function InIcon(props: IconProps) {
  return <IconBase {...props}><path d="M12 5v14" /><path d="m7 10 5-5 5 5" /></IconBase>;
}

export function OutIcon(props: IconProps) {
  return <IconBase {...props}><path d="M12 5v14" /><path d="m7 14 5 5 5-5" /></IconBase>;
}
