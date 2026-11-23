# Como criar um módulo novo em 5 passos

O Mixium carrega módulos registrados na API Python. Cada módulo declara seu
contrato Pydantic, executa uma função de cálculo e usa o mesmo formulário
genérico do site. Nenhum módulo precisa criar uma tela própria.

## 1. Defina entradas e saídas

Crie `app/modules/meu_modulo.py`. Declare modelos Pydantic para entradas e
saídas e listas `entradas` e `saidas` com chave, rótulo, tipo, unidade, limites
e obrigatoriedade. O modelo Pydantic valida os valores recebidos pela API.

## 2. Implemente `calcular(entradas)`

Mantenha a função determinística e sem acesso ao HTTP ou banco. Ela recebe o
modelo de entrada validado e devolve o modelo de saída. Isso facilita revisar a
matemática e permite reutilizar o módulo.

## 3. Registre o módulo

Importe a instância `CalculationModule` em `app/modules/registry.py` e adicione-a
ao dicionário `MODULES`, usando um identificador estável em minúsculas. A API e o
catálogo do site passam a descobrir o módulo por `GET /modulos`; o formulário é
gerado a partir de `GET /modulos/{id}/schema`.

## 4. Persista somente dados comuns

O endpoint `POST /modulos/{id}/calcular` valida as entradas, executa o módulo e
salva entradas e saídas em JSONB na tabela comum `mixium_calculations`. O dump
existente já contém os dados de usuários, materiais, traços e corpos de prova.
Se um dado novo for realmente comum a vários módulos, crie uma migração Alembic;
não altere tabelas manualmente. Dados exclusivos do módulo ficam no JSONB.

## 5. Abra pelo card e confira o schema

Inicie a API e o site. O catálogo cria o card com o nome e descrição retornados
por `GET /modulos`. Ao abrir, a página genérica busca o schema, monta o
formulário, envia o cálculo e mostra o resultado salvo.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Preencha DATABASE_URL no backend/.env; mantenha-a privada.
alembic upgrade head
uvicorn app.main:app --reload
```

No terminal do front-end, configure `NEXT_PUBLIC_MODULES_API_URL` (padrão local
`http://localhost:8000`) e rode `npm run dev`.

## Exemplo inicial: IPT/EPUSP

O módulo `ipt-epusp` calcula o proporcionamento e os consumos por metro cúbico a
partir de parâmetros informados. Usa
`α = (1 + a) / (1 + m)`, então `a = α(1 + m) − 1` e `p = m − a`; em seguida,
calcula o consumo de cimento pelo método dos volumes absolutos e obtém os demais
consumos pelas proporções do traço. O formulário é o genérico do Mixium.

Esta versão pressupõe que `m`, teor de argamassa, relação água/cimento e massas
específicas já foram determinados para os materiais escolhidos. Ela não ajusta
as leis de Abrams, Lyse e Molinari a resultados experimentais, nem substitui a
dosagem experimental. A formulação de referência está descrita em materiais
acadêmicos da [UFPR](https://dcc.ufpr.br/wp-content/uploads/2020/08/TC-031-Dosagem-2020-1.pdf)
e da [UFSC](https://repositorio.ufsc.br/bitstream/handle/123456789/83112/226913.pdf?isAllowed=y&sequence=1).
