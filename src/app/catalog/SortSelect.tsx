"use client";

import { useRouter } from "next/navigation";

type Option = { value: string; label: string; href: string };

export default function SortSelect({ value, options }: { value: string; options: Option[] }) {
  const router = useRouter();
  return (
    <label className="sort-select">
      <span>Sort</span>
      <select
        value={value}
        onChange={(event) => {
          const option = options.find((item) => item.value === event.target.value);
          if (option) router.push(option.href, { scroll: false });
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}
