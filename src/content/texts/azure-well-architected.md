> [!definicao]
>
> O **Azure Well-Architected Framework** é um guia da Microsoft com **cinco pilares** para avaliar se uma arquitetura é boa **para o que o negócio precisa**.

> [!analogia] A mesa de cinco pernas
>
> Corte uma perna e a mesa balança. Mas uma perna **mais comprida** que as outras também entorta tudo. O objetivo não é nota dez em cada pilar. É a mesa **parada**.

```animacao
cobertor-curto
```

## Os cinco pilares

| Pilar | A pergunta | Exemplo de resposta |
| --- | --- | --- |
| **Reliability** (confiabilidade) | O que acontece quando algo quebra? | Três zonas e restauração testada |
| **Security** (segurança) | Quem consegue entrar, e até onde vai? | MFA, permissão mínima, rede privada |
| **Cost Optimization** (custo) | Cada real gasto traz retorno? | Desligar o ambiente de teste à noite |
| **Operational Excellence** (operação) | Como mudamos sem medo? | Terraform, pipeline e volta rápida |
| **Performance Efficiency** (desempenho) | Aguenta crescer? | Escala automática e cache |

## As trocas

| Decisão | Ganha | Perde |
| --- | --- | --- |
| Segunda região ativa | Confiabilidade | Custo e simplicidade |
| Firewall inspecionando tudo | Segurança | Latência e custo |
| Uma VM só, pequena | Custo | Confiabilidade |
| Cache na frente do banco | Desempenho | Dados podem ficar velhos |

> [!sim] Escreva a troca
>
> *"Ficamos em uma região porque 4 horas parados custam menos que a segunda região."* Essa frase vale mais que um desenho bonito: daqui a um ano, alguém confere se ainda é verdade.

## Como usar sem virar burocracia

1. Escolha **um** sistema importante.
2. Faça a avaliação gratuita no site da Microsoft, a **Well-Architected Review**.
3. Pegue as **três** recomendações com maior risco. Só três.
4. Resolva, anote e repita em alguns meses.

O **Azure Advisor** faz uma versão automática disso: olha os seus recursos e sugere melhorias nos mesmos cinco pilares.

> [!nao] Seguir o desenho de referência ao pé da letra
>
> O **Architecture Center** mostra arquiteturas para bancos e varejistas gigantes. Copiar aquilo para um site com 200 visitas por dia dá uma conta de milhares de dólares e zero benefício.
