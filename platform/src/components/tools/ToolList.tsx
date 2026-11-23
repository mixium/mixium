import Link from "next/link";
import type { Tool } from "@/lib/types";

export function ToolList({ tools }: { tools: Tool[] }) {
  return (
    <ul className="mx-tool-list">
      {tools.map((tool) => (
        <li key={tool.id}>
          <Link href={`/ferramentas/${tool.slug}`} className="mx-tool-row">
            <span className="mx-tool-row__name">{tool.name}</span>
            <span className="mx-tool-row__summary">{tool.summary}</span>
            {tool.category ? <span className="mx-tool-row__tag">{tool.category}</span> : <span />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
