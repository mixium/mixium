-- =============================================================================
-- Mixium — acesso temporário sem login para testar a ferramenta de concreto
-- =============================================================================
-- Libera somente as seis tabelas usadas pela ferramenta. Enquanto esta
-- migração estiver ativa, qualquer visitante pode ler, inserir, alterar e
-- apagar esses registros. Não aplicar em produção.
--
-- Para encerrar o modo de teste, execute o bloco de reversão no final deste
-- arquivo. A autenticação normal do restante da plataforma não é alterada.
-- =============================================================================

begin;

grant usage on schema public to anon;

grant select, insert, update, delete on table
  public."MaterialEspecie",
  public."FatorEmissaoMaterial",
  public."Traco",
  public."TracoMaterial",
  public."ConcretoProducao",
  public."ConcretoAmostraResistencia"
to anon;

revoke all on sequence
  public."MaterialEspecie_id_MaterialEspecie_seq",
  public."FatorEmissaoMaterial_id_FatorEmissao_seq",
  public."Traco_id_Traco_seq",
  public."ConcretoProducao_id_Concreto_seq",
  public."ConcretoAmostraResistencia_id_ConcretoAmostraResistencia_seq",
  public."ConcretoAmostraResistencia_numero_corpodeprova_seq"
from anon;

grant usage, select on sequence
  public."MaterialEspecie_id_MaterialEspecie_seq",
  public."FatorEmissaoMaterial_id_FatorEmissao_seq",
  public."Traco_id_Traco_seq",
  public."ConcretoProducao_id_Concreto_seq",
  public."ConcretoAmostraResistencia_id_ConcretoAmostraResistencia_seq",
  public."ConcretoAmostraResistencia_numero_corpodeprova_seq"
to anon;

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
    policy_name := 'mixium_enrico_' || lower(table_name) || '_public_test';
    execute format('drop policy if exists %I on public.%I', policy_name, table_name);
    execute format(
      'create policy %I on public.%I for all to anon using (true) with check (true)',
      policy_name,
      table_name
    );
  end loop;
end $$;

grant execute on function public.mixium_create_enrico_traco(
  text, text, text, numeric, numeric, numeric, numeric, jsonb
) to anon;

commit;

-- REVERSÃO DO MODO PÚBLICO (executar ao encerrar os testes):
-- begin;
-- revoke execute on function public.mixium_create_enrico_traco(
--   text, text, text, numeric, numeric, numeric, numeric, jsonb
-- ) from anon;
-- revoke all on table
--   public."MaterialEspecie", public."FatorEmissaoMaterial", public."Traco",
--   public."TracoMaterial", public."ConcretoProducao",
--   public."ConcretoAmostraResistencia"
-- from anon;
-- revoke all on sequence
--   public."MaterialEspecie_id_MaterialEspecie_seq",
--   public."FatorEmissaoMaterial_id_FatorEmissao_seq",
--   public."Traco_id_Traco_seq",
--   public."ConcretoProducao_id_Concreto_seq",
--   public."ConcretoAmostraResistencia_id_ConcretoAmostraResistencia_seq",
--   public."ConcretoAmostraResistencia_numero_corpodeprova_seq"
-- from anon;
-- do $$
-- declare
--   table_name text;
-- begin
--   foreach table_name in array array[
--     'MaterialEspecie', 'FatorEmissaoMaterial', 'Traco', 'TracoMaterial',
--     'ConcretoProducao', 'ConcretoAmostraResistencia'
--   ] loop
--     execute format('drop policy if exists %I on public.%I',
--       'mixium_enrico_' || lower(table_name) || '_public_test', table_name);
--   end loop;
-- end $$;
-- commit;
