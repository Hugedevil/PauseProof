interface LogoProps {
  variant?: 'default' | 'inverted';
  size?: number;
}

export function Logo({ variant = 'default', size = 32 }: LogoProps) {
  const outerFill = variant === 'inverted' ? '#0F2942' : '#001428';
  const innerFill = variant === 'inverted' ? '#173A5C' : '#0F2942';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M16 2.5L4.5 7.2V15.4C4.5 22.4 9.4 28.8 16 30.5C22.6 28.8 27.5 22.4 27.5 15.4V7.2L16 2.5Z"
        fill={outerFill}
      />
      <path
        d="M16 5.2L7 8.9V15.4C7 21 10.9 26.2 16 27.7C21.1 26.2 25 21 25 15.4V8.9L16 5.2Z"
        fill={innerFill}
      />
      <path
        d="M12 16.2L14.7 18.9L20.5 13.1"
        stroke="#6BD8CB"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
