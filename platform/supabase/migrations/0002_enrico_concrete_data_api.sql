-- =============================================================================
-- Mixium Platform — acesso autenticado às telas do banco técnico do Enrico
-- =============================================================================
-- Pressupõe que as tabelas do dump de Enrico já existam no mesmo projeto
-- Supabase. Esta migração não importa dados nem modifica a estrutura dessas
-- tabelas. O acesso da plataforma é feito com a chave pública + sessão do
-- usuário; nenhuma service_role é necessária no app.
-- =============================================================================

begin;

grant usage on schema public to authenticated;

-- As telas integradas usam um conjunto pequeno de tabelas do schema legado.
-- Registros são compartilhados por usuários autenticados da plataforma.
grant select, insert, update, delete on table
  public."MaterialEspecie",
  public."FatorEmissaoMaterial",
  public."Traco",
  public."TracoMaterial",
  public."ConcretoProducao",
  public."ConcretoAmostraResistencia"
to authenticated;

revoke all on table
  public."MaterialEspecie",
  public."FatorEmissaoMaterial",
  public."Traco",
  public."TracoMaterial",
  public."ConcretoProducao",
  public."ConcretoAmostraResistencia"
from anon, authenticated, public;

grant select, insert, update, delete on table
  public."MaterialEspecie",
  public."FatorEmissaoMaterial",
  public."Traco",
  public."TracoMaterial",
  public."ConcretoProducao",
  public."ConcretoAmostraResistencia"
to authenticated;

grant usage, select on sequence
  public."MaterialEspecie_id_MaterialEspecie_seq",
  public."FatorEmissaoMaterial_id_FatorEmissao_seq",
  public."Traco_id_Traco_seq",
  public."ConcretoProducao_id_Concreto_seq",
  public."ConcretoAmostraResistencia_id_ConcretoAmostraResistencia_seq",
  public."ConcretoAmostraResistencia_numero_corpodeprova_seq"
to authenticated;

revoke all on sequence
  public."MaterialEspecie_id_MaterialEspecie_seq",
  public."FatorEmissaoMaterial_id_FatorEmissao_seq",
  public."Traco_id_Traco_seq",
  public."ConcretoProducao_id_Concreto_seq",
  public."ConcretoAmostraResistencia_id_ConcretoAmostraResistencia_seq",
  public."ConcretoAmostraResistencia_numero_corpodeprova_seq"
from anon, authenticated, public;

grant usage, select on sequence
  public."MaterialEspecie_id_MaterialEspecie_seq",
  public."FatorEmissaoMaterial_id_FatorEmissao_seq",
  public."Traco_id_Traco_seq",
  public."ConcretoProducao_id_Concreto_seq",
  public."ConcretoAmostraResistencia_id_ConcretoAmostraResistencia_seq",
  public."ConcretoAmostraResistencia_numero_corpodeprova_seq"
to authenticated;

do $$
declare
  table_name text;
  policy_name text;
begin
  foreach table_name in array array[
    'MaterialEspecie',
    'FatorEmissaoMaterial',
    'Traco',
    'TracoMaterial',
    'ConcretoProducao',
    'ConcretoAmostraResistencia'
  ] loop
    policy_name := 'mixium_enrico_' || lower(table_name) || '_authenticated';
    execute format('alter table public.%I enable row level security', table_name);
    execute format('drop policy if exists %I on public.%I', policy_name, table_name);
    execute format(
      'create policy %I on public.%I for all to authenticated using (auth.uid() is not null) with check (auth.uid() is not null)',
      policy_name,
      table_name
    );
  end loop;
end $$;

-- Cria um traço e sua composição numa única transação. As verificações de RLS
-- continuam valendo porque a função é SECURITY INVOKER (padrão).
create or replace function public.mixium_create_enrico_traco(
  p_name text,
  p_concrete_type text,
  p_color text,
  p_fck numeric,
  p_target_slump numeric,
  p_cement_consumption numeric,
  p_specific_mass numeric,
  p_materials jsonb
)
returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  new_mix_id integer;
  material_row jsonb;
  material_id integer;
  material_quantity numeric;
begin
  if nullif(trim(p_name), '') is null then
    raise exception 'O nome do traço é obrigatório.';
  end if;
  if jsonb_typeof(p_materials) is distinct from 'array' or jsonb_array_length(p_materials) = 0 then
    raise exception 'A composição do traço deve ser uma lista.';
  end if;

  insert into public."Traco" (
    "Nome",
    "TipoConcreto",
    "Cor",
    "fckest28_MPa",
    "SlumpAlvo_cm",
    "ConsumoCimento_kg_m3",
    massaespecifica_real_kg_m3
  ) values (
    trim(p_name),
    nullif(trim(p_concrete_type), ''),
    coalesce(nullif(trim(p_color), ''), 'Cinza'),
    p_fck,
    p_target_slump,
    p_cement_consumption,
    p_specific_mass
  ) returning "id_Traco" into new_mix_id;

  for material_row in select value from jsonb_array_elements(p_materials)
  loop
    material_id := (material_row ->> 'material_id')::integer;
    material_quantity := (material_row ->> 'quantity')::numeric;
    if material_id <= 0 or material_quantity <= 0 then
      raise exception 'Materiais e quantidades precisam ser maiores que zero.';
    end if;
    insert into public."TracoMaterial" (
      "id_Traco", "id_MaterialEspecie", "Quantidade_unitaria"
    ) values (new_mix_id, material_id, material_quantity);
  end loop;

  return new_mix_id;
end;
$$;

revoke all on function public.mixium_create_enrico_traco(
  text, text, text, numeric, numeric, numeric, numeric, jsonb
) from public, anon;
grant execute on function public.mixium_create_enrico_traco(
  text, text, text, numeric, numeric, numeric, numeric, jsonb
) to authenticated;

commit;
