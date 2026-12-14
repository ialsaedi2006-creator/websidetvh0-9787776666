import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/shared";
import { EntityForm } from "@/components/admin/EntityForm";
import { entities } from "@/lib/admin-entities";
import { requireAdmin } from "../../../actions";

export default async function EntityEdit({ params }: { params: Promise<{ entity: string; id: string }> }) {
  const { entity, id } = await params;
  const def = entities[entity];
  if (!def) notFound();
  const { supabase } = await requireAdmin();
  const isNew = id === "new";
  let row: Record<string, unknown> = { is_published: entity !== "testimonials", sort_order: 0, published_at: new Date().toISOString(), icon: "scale" };
  if (!isNew) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
    const { data } = await supabase.from(def.table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data;
  }
  const needsCategories = def.fields.some((f) => f.type === "category");
  const categories = needsCategories ? ((await supabase.from("categories").select("id,name_ar").order("name_ar")).data ?? []) : [];
  return (
    <>
      <PageTitle title={isNew ? `إضافة ${def.singular}` : `تعديل ${def.singular}`}>
        <Link href={`/admin/${entity}`} className="text-sm text-muted hover:underline">← العودة إلى {def.title}</Link>
      </PageTitle>
      <EntityForm entity={entity} id={isNew ? "" : id} fields={def.fields} row={row} categories={categories} />
    </>
  );
}
