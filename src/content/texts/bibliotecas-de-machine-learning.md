> [!definicao]
>
> Uma **biblioteca** é código pronto que você importa para não começar do zero. Em Machine Learning há centenas. Este artigo organiza as principais **pela necessidade** e diz quais ignorar por enquanto.

> [!analogia] A caixa de ferramentas de casa
>
> Quem se muda compra martelo, chave de fenda e fita métrica. Não compra a serra circular “por via das dúvidas”. Ela fica na loja, e você vai buscar no dia em que tiver uma **tábua para cortar**. Quem compra tudo antes tropeça na caixa e continua sem saber pendurar um quadro.

```animacao
caixa-de-ferramentas-de-casa-ml
```

## O kit do primeiro mês

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install numpy pandas matplotlib scikit-learn jupyterlab
```

O que cada uma faz, no menor exemplo possível:

```py
import numpy as np                                         # contas com muitos números de uma vez
import pandas as pd                                        # tabelas
from sklearn.linear_model import LogisticRegression        # modelos prontos

t = pd.DataFrame({"horas": [1, 2, 3, 6, 7, 8], "passou": [0, 0, 0, 1, 1, 1]})
modelo = LogisticRegression().fit(t[["horas"]], t["passou"])
novas = pd.DataFrame({"horas": [2.5, 7.5]})
print("média de horas:", np.mean(t["horas"]).round(1))
print("chance de passar:", modelo.predict_proba(novas)[:, 1].round(2))
```

```text
média de horas: 4.5
chance de passar: [0.11 0.96]
```

Quer conferir o que já tem instalado? Este trecho não quebra se faltar algo:

```py
from importlib.metadata import PackageNotFoundError, version
for nome in ("numpy", "pandas", "scikit-learn", "torch", "nao-existe"):
    try: print(f"{nome:<14}{version(nome)}")
    except PackageNotFoundError: print(f"{nome:<14}falta instalar")
```

```text
numpy         2.5.5
pandas        3.1.2
scikit-learn  1.10.0
torch         2.16.0+cpu
nao-existe    falta instalar
```

## O mapa, por necessidade

### Da etapa 1 à 6

| Preciso de | Comece com | Observação |
| --- | --- | --- |
| Isolar o projeto | `venv` e `pip`, ou `uv` | [Um ambiente por projeto](/conceitos/ambiente-isolado-para-ml). JupyterLab para explorar, pytest para testar |
| Código arrumado | Ruff e mypy | Ajudam quando o experimento vira projeto |
| Contas | NumPy, SciPy | [Arrays](/conceitos/arrays-no-numpy), matrizes esparsas, distribuições |
| Tabelas | pandas | [Parquet com PyArrow, SQL local com DuckDB](/conceitos/formatos-de-dados-para-ml), quando o arquivo cresce. Polars é outra opção |
| Gráficos | Matplotlib, Seaborn | Plotly, se precisar clicar no gráfico |
| Modelos de tabela | scikit-learn | Joblib guarda o modelo treinado |
| Boosting | O do próprio scikit-learn | Depois compare com **um**: [XGBoost, LightGBM ou CatBoost](/conceitos/ferramentas-de-boosting) |
| Estatística | statsmodels | PyMC e ArviZ para [modelos bayesianos](/conceitos/modelagem-bayesiana) |
| Ajustar, explicar, reequilibrar | Optuna, SHAP, imbalanced-learn | São três problemas **diferentes** |

### Da etapa 7 à 12

| Preciso de | Comece com | Observação |
| --- | --- | --- |
| Redes neurais | PyTorch | torchvision para imagem, torchaudio para som. Keras, TensorFlow e JAX são alternativas: aprenda **uma** |
| Texto | tokenizers, transformers, datasets | spaCy para gramática e entidades. accelerate e peft quando for [ajustar pesos](/conceitos/lora) |
| Ler documentos | pypdf, Beautiful Soup | OCRmyPDF para PDF digitalizado: exige programas e idiomas instalados no sistema |
| Busca por sentido | sentence-transformers, pgvector, psycopg | O pgvector também precisa existir **no servidor** PostgreSQL. FAISS é uma opção local |
| RAG | Funções suas | [LlamaIndex, LangChain](/conceitos/o-que-e-rag) e Ragas quando houver uma etapa concreta a simplificar |
| Servir o modelo | FastAPI, Pydantic, Uvicorn | grpcio se o contrato for gRPC. O [NestJS](/conceitos/topologia-nestjs-e-python) cuida de identidade |
| Operar | MLflow, DVC, Pandera, OpenTelemetry | Experimentos, versões de dados, contratos e traces |

### Especializações

| Tarefa | Ferramenta |
| --- | --- |
| [Quanto tempo até acontecer](/conceitos/analise-de-sobrevivencia) | lifelines |
| [Dados em fluxo](/conceitos/aprendizado-online) | River |
| [Aprender por tentativa](/conceitos/algoritmos-de-aprendizado-por-reforco) | Gymnasium |
| [Grafos](/conceitos/redes-neurais-em-grafos) | PyTorch Geometric |

## Antes de instalar mais uma

Faça três perguntas:

1. **Que linha do meu código** ela vai substituir?
2. Ela é mantida? Olhe a data da última versão e as versões de Python aceitas.
3. Como eu saio dela, se precisar?

> [!sim] Escreva a primeira versão à mão
>
> Um RAG mínimo cabe em poucas dezenas de linhas, como em [consulta no RAG](/conceitos/consulta-no-rag). Depois de escrevê-lo, você entende o que o *framework* esconde e sabe dizer se precisa dele.

> [!nao] Instale tudo no Python do sistema
>
> Dois projetos vão pedir versões diferentes da mesma biblioteca, e um deles vai parar. Um ambiente por projeto evita isso.

> [!atencao] Abrir um modelo pode executar código
>
> Arquivos *pickle* e *joblib*, os mais comuns no scikit-learn, rodam o que estiver dentro deles ao abrir. Um “modelo grátis” de um fórum pode ser um programa malicioso. Para trocar arquivos com outras pessoas, prefira formatos que só guardam números, como *safetensors*, para redes, e *skops*, para o scikit-learn.
