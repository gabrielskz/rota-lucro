import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export function RoadIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m8 3-3 18M16 3l3 18M12 4v4M12 12v4M12 20v1"/></BaseIcon>;
}

export function TrashIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/></BaseIcon>;
}

export function XIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m6 6 12 12M18 6 6 18"/></BaseIcon>;
}

export function CheckIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m5 12 4 4L19 6"/></BaseIcon>;
}

export function ChartIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M5 19v-8M12 19V5M19 19v-5"/></BaseIcon>;
}

export function HomeIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></BaseIcon>;
}

export function ChevronLeftIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m15 18-6-6 6-6"/></BaseIcon>;
}

export function ChevronRightIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="m9 18 6-6-6-6"/></BaseIcon>;
}

export function UserIcon(props: IconProps) {
  return <BaseIcon {...props}><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-3.6 4-5.5 7.5-5.5s6.5 1.9 7.5 5.5"/></BaseIcon>;
}

export function AlertIcon(props: IconProps) {
  return <BaseIcon {...props}><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></BaseIcon>;
}
