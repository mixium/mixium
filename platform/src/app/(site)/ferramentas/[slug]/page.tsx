import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getPublishedToolBySlug } from "@/lib/data/tools";
import { ToolFrame } from "@/components/tools/ToolFrame";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getPublishedToolBySlug(slug);
  return tool ? { title: tool.name, description: tool.summary } : { title: "Ferramenta" };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = await getPublishedToolBySlug(slug);
  if (!tool) notFound();

  return (
    <div className="mx-shell mx-page">
      <Link href="/ferramentas" className="mx-back">
        <ArrowLeft aria-hidden="true" />
        Todas as ferramentas
      </Link>

      <h1 className="mx-page__title">{tool.name}</h1>
      {tool.summary && <p className="mx-page__lead">{tool.summary}</p>}

      <div style={{ marginTop: 32 }}>
        {tool.embed_mode === "embed" ? (
          <>
            <ToolFrame url={tool.embed_url} title={tool.name} />
            <p className="mx-toolmeta">
              Esta ferramenta é executada em um ambiente isolado da plataforma.
              {tool.embed_url && (
                <a className="mx-link" href={tool.embed_url} target="_blank" rel="noopener noreferrer">
                  Abrir em nova aba
                </a>
              )}
            </p>
          </>
        ) : tool.embed_url ? (
          <a className="mx-btn" href={tool.embed_url} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden="true" size={18} />
            Abrir ferramenta
          </a>
        ) : (
          <div className="mx-notice mx-notice--info">Esta ferramenta ainda não tem um endereço de acesso.</div>
        )}
      </div>

      {tool.description && (
        <div className="mx-prose" style={{ marginTop: 40 }}>
          {tool.description.split(/\n{2,}/).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      )}
    </div>
  );
}
