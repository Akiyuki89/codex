> [!definicao]
>
> Nesta prática, dois modelos multilíngues buscam no **mesmo acervo** com as **mesmas perguntas**, separadas em paráfrase, nome próprio e sigla. Você registra qualidade, tempo e tamanho.

> [!analogia] Dois garçons, os mesmos pedidos
>
> Os clientes pedem “aquele refrigerante escuro” (**paráfrase**), “um Juriti gelado” (**nome próprio**) e “uma CX” (**sigla**). Um garçom entende bem conversa e tropeça nos nomes da casa. O outro tropeça menos, e também erra. Para contratar, anote os erros **por tipo de pedido**.

```animacao
dois-garcons-ml
```

## O acervo

São 48 textos curtos da central de ajuda do **Fichário**, um sistema fictício para lojas de cartas. Este arquivo volta em vários artigos da etapa 10. Salve como `acervo.csv`:

```csv acervo.csv
id|tema|titulo|texto
a01|acesso|Trocar a senha|Em Minha conta, escolha Segurança e depois Trocar senha. O link enviado por e-mail vale por 30 minutos.
a02|acesso|Conta bloqueada|Depois de 5 tentativas erradas, a conta fica travada por 15 minutos. Um administrador pode liberar antes disso.
a03|acesso|Verificação em duas etapas (2FA)|O 2FA pede um código de 6 dígitos do aplicativo autenticador. Guarde os 10 códigos de reserva em lugar seguro.
a04|acesso|Login único com SSO|O SSO usa SAML 2.0 e existe só no plano Harpia. Quem configura é o administrador, em Empresa, Login único.
a05|acesso|Papéis de usuário|Leitor só consulta. Balconista registra vendas. Gerente altera preços. Administrador convida pessoas e muda o plano.
a06|acesso|Convidar alguém da equipe|Em Equipe, clique em Convidar e informe o e-mail e o papel. O convite expira em 7 dias.
a07|cobranca|Plano Sabiá|O Sabiá é o plano gratuito: 1 loja, 2 usuários e até 500 cartas cadastradas.
a08|cobranca|Plano Curió|O Curió permite 3 lojas, 10 usuários e cartas sem limite. Inclui a integração com a balança postal.
a09|cobranca|Plano Harpia|O Harpia é para redes: lojas sem limite, login único, trilha de auditoria e atendimento em 2 horas.
a10|cobranca|Reembolso|O pedido de reembolso pode ser feito em até 30 dias depois da cobrança. O valor volta pelo mesmo meio de pagamento.
a11|cobranca|Cancelar a assinatura|O cancelamento vale no fim do período já pago. Os dados ficam disponíveis para download por 90 dias.
a12|cobranca|Boleto em atraso|Com 10 dias de atraso, a loja entra em modo somente leitura. O acesso completo volta em até 1 dia útil após o pagamento.
a13|cobranca|Nota fiscal da assinatura (NFS-e)|A NFS-e da mensalidade sai no dia 5 e vai para o e-mail financeiro cadastrado em Empresa.
a14|acervo|Cadastrar carta por foto|Aponte a câmera para a frente da carta. O aplicativo reconhece a edição e pede que você confirme o estado.
a15|acervo|Estados de conservação|Usamos cinco estados: nova, quase nova, pouco usada, usada e danificada. O preço sugerido muda conforme o estado.
a16|acervo|Exportar o acervo em CSV|Em Acervo, Exportar, escolha CSV. O arquivo traz código, edição, estado, quantidade e preço de cada carta.
a17|acervo|Importar planilha|A importação aceita CSV e XLSX com até 20 mil linhas. Linhas com erro vão para um relatório, e o resto entra.
a18|acervo|Cartas duplicadas|A ferramenta Unificar junta cadastros iguais e soma as quantidades. A ação pode ser desfeita em até 24 horas.
a19|acervo|Reservar uma carta|A reserva segura a carta por 48 horas no nome do cliente. Depois disso, ela volta sozinha para a vitrine.
a20|acervo|Coleção Aurora Boreal|A coleção Aurora Boreal tem 180 cartas, com 12 raras. Os códigos começam com AB.
a21|acervo|Coleção Mata Atlântica|A coleção Mata Atlântica tem 240 cartas, com 20 raras. Os códigos começam com MA.
a22|vendas|Emitir NF-e na venda|A NF-e sai ao concluir a venda, se o certificado digital A1 estiver válido. Sem ele, a venda fica como pendente.
a23|vendas|Troca de mercadoria|O cliente pode trocar uma carta em até 7 dias, com o recibo. A carta volta ao acervo com o estado revisado.
a24|vendas|Pagamento por Pix|O QR Code do Pix vale por 10 minutos. A confirmação aparece na tela do caixa sem precisar atualizar.
a25|vendas|Desconto máximo|O balconista pode dar até 5% de desconto. O gerente pode dar até 20%. Acima disso, só o administrador.
a26|vendas|Fechar o caixa|No fim do dia, conte o dinheiro e informe o total. Diferenças acima de 10 reais pedem uma justificativa.
a27|vendas|Vale-presente|O vale-presente tem validade de 12 meses e pode ser usado em mais de uma compra.
a28|api|Limite de chamadas da API|Cada conta pode fazer 600 chamadas por minuto. Acima disso, a API responde 429 e informa quando tentar de novo.
a29|api|Chaves de API|Crie uma chave em Empresa, Integrações. Ela aparece uma única vez e pode ser revogada a qualquer momento.
a30|api|Webhooks|O webhook avisa o seu sistema quando uma venda é concluída. Se a sua URL falhar, tentamos de novo por 24 horas.
a31|api|Erro E-417|O erro E-417 aparece quando o código da carta não existe na edição informada. Confira as duas letras iniciais.
a32|api|Erro E-503|O erro E-503 indica manutenção em andamento. Consulte a página de status e espere alguns minutos.
a33|api|Ambiente de testes|O ambiente de testes usa dados fictícios e chaves que começam com teste_. Nada do que se faz ali gera cobrança.
a34|integracoes|Conector Juriti|O Juriti liga o acervo a lojas virtuais e atualiza o estoque a cada 5 minutos. Disponível a partir do plano Curió.
a35|integracoes|Conector Tucano|O Tucano envia as vendas do dia para o sistema do contador, sempre às 23 horas.
a36|integracoes|Etiquetas e impressora térmica|A impressora precisa aceitar etiquetas de 40 por 25 milímetros. O teste de impressão fica em Dispositivos.
a37|integracoes|Balança postal|A balança calcula o frete na hora do envio. Funciona por cabo USB e precisa do aplicativo de computador.
a38|privacidade|Pedidos da LGPD|O titular pode pedir cópia ou exclusão dos seus dados. O prazo de resposta é de 15 dias.
a39|privacidade|Contrato de tratamento de dados (DPA)|O DPA pode ser assinado de forma eletrônica em Empresa, Documentos. A cópia assinada fica guardada ali.
a40|privacidade|Trilha de auditoria|A trilha registra quem mudou o quê e quando. Os registros ficam guardados por 12 meses.
a41|privacidade|Cópias de segurança|O backup é feito toda noite, e guardamos os últimos 35 dias. A restauração é pedida ao suporte.
a42|suporte|Horário de atendimento|O chat funciona de segunda a sábado, das 9h às 19h. Fora desse horário, abra um chamado.
a43|suporte|Prazos do SLA|O SLA promete a primeira resposta em 8 horas úteis no plano Curió e em 2 horas no plano Harpia.
a44|suporte|Modo escuro|Em Preferências, Aparência, escolha Escuro. A opção vale só para o aparelho em que você está.
a45|suporte|Usar sem internet|O aplicativo registra vendas sem conexão por até 72 horas e envia tudo quando a rede volta.
a46|suporte|Aplicativo lento|Feche outras abas, limpe o cache e atualize o aplicativo. Se continuar, envie o registro técnico ao suporte.
a47|suporte|Pedir uma melhoria|Sugestões vão para o mural de ideias. As mais votadas entram na conversa do próximo trimestre.
a48|suporte|Trocar o e-mail da conta|O novo e-mail recebe uma confirmação. Até você confirmar, os avisos continuam indo para o antigo.
```

As 40 perguntas, com a evidência certa de cada uma, estão em [conjunto de avaliação](/conceitos/conjunto-de-avaliacao-para-rag): copie o `perguntas.csv` de lá. Este leitor junta os dois:

```py acervo.py
import csv

def ler(arquivo):
    with open(arquivo, encoding="utf-8") as f:
        return list(csv.DictReader(f, delimiter="|"))

ACERVO = ler("acervo.csv")
IDS = [a["id"] for a in ACERVO]
TEXTOS = [f"{a['titulo']}. {a['texto']}" for a in ACERVO]
PERGUNTAS = ler("perguntas.csv")
for p in PERGUNTAS:                                   # "a01=2 a02=1" -> {"a01": 2, "a02": 1}
    p["evidencias"] = {k: int(v) for k, v in (x.split("=") for x in p["evidencias"].split())}
COM_RESPOSTA = [p for p in PERGUNTAS if p["evidencias"]]
```

## A comparação

Usamos só as perguntas que têm resposta. Contamos quantas vezes uma evidência aparece em **1º lugar** e quantas vezes ela aparece **entre os 3 primeiros**.

```py comparar_modelos.py
import time
import numpy as np
from acervo import TEXTOS, IDS, COM_RESPOSTA
from vetores import Codificador

consultas = [p["pergunta"] for p in COM_RESPOSTA]
ordens = {}
for nome in ("minilm", "e5"):
    codificar = Codificador(nome)
    codificar(TEXTOS[:4])  # aquecimento, fora do relógio
    inicio = time.perf_counter()
    V = codificar(TEXTOS)
    t_acervo = time.perf_counter() - inicio
    inicio = time.perf_counter()
    Q = np.vstack(
        [codificar([c], pergunta=True) for c in consultas]
    )  # uma por vez, como na vida real
    t_pergunta = (time.perf_counter() - inicio) / len(consultas)
    ordens[nome] = np.argsort(-(Q @ V.T), axis=1)
    print(
        f"{nome:<7} índice {V.nbytes / 1024:.0f} KB | acervo {t_acervo * 1000:.0f} ms | "
        f"pergunta {t_pergunta * 1000:.1f} ms"
    )
```

```text
minilm  índice 72 KB | acervo 522 ms | pergunta 5.5 ms
e5      índice 72 KB | acervo 254 ms | pergunta 4.5 ms
```

Agora, a qualidade por tipo:

```py comparar_modelos.py
def no_topo(ordem, pergunta, k):
    return any(IDS[j] in pergunta["evidencias"] for j in ordem[:k])

for tipo in ("parafrase", "nome", "sigla", "multi"):
    linhas = [i for i, p in enumerate(COM_RESPOSTA) if p["tipo"] == tipo]
    partes = [f"{nome}: 1º {sum(no_topo(ordens[nome][i], COM_RESPOSTA[i], 1) for i in linhas):>2}, "
              f"top 3 {sum(no_topo(ordens[nome][i], COM_RESPOSTA[i], 3) for i in linhas):>2}"
              for nome in ordens]
    print(f"{tipo:<10}({len(linhas):>2})  " + "   ".join(partes))
```

```text
parafrase (15)  minilm: 1º 10, top 3 12   e5: 1º 12, top 3 14
nome      ( 6)  minilm: 1º  5, top 3  6   e5: 1º  6, top 3  6
sigla     ( 9)  minilm: 1º  7, top 3  8   e5: 1º  8, top 3  9
multi     ( 4)  minilm: 1º  3, top 3  3   e5: 1º  3, top 3  4
```

E as perguntas em que um acertou o primeiro lugar e o outro não:

```py comparar_modelos.py
for i, p in enumerate(COM_RESPOSTA):
    a, b = (no_topo(ordens[n][i], p, 1) for n in ("minilm", "e5"))
    if a != b:
        print("só minilm" if a else "só e5    ", "|", p["tipo"], "|", p["pergunta"])
```

```text
só e5     | parafrase | a internet caiu, ainda consigo vender?
só e5     | sigla | limite de chamadas antes do 429
só minilm | parafrase | parei de pagar, o que acontece com a loja?
só e5     | parafrase | o cliente se arrependeu e quer outra carta
só e5     | parafrase | cadastrei a mesma carta duas vezes
só e5     | nome | quantas cartas cabem no Sabiá?
```

## O que concluir

- O `e5` pôs a evidência em 1º lugar em 29 das 34 perguntas, e o `minilm`, em 25. Entre os 3 primeiros, 33 contra 29.
- A diferença veio de poucas perguntas: cinco a favor de um, uma a favor do outro. É um **bom sinal**, e não uma prova. O módulo de [protocolo](/conceitos/protocolo-de-avaliacao-de-busca) mostra como pesar isso.
- Paráfrase é o ponto fraco dos dois. Nome próprio e sigla ajudam, porque a palavra rara aparece igual no texto.
- O índice empata em 72 KB: mesma dimensão, mesma quantidade de textos.
- O tempo **contraria a ficha**: os dois têm 12 camadas, e um andou mais depressa que o outro. O que muda é a forma de compressão de cada arquivo neste processador. Meça na máquina em que vai rodar.

## Limitação

São 48 textos, todos curtos: o limite de 128 tokens do `minilm` nem apareceu. As perguntas foram escritas por quem escreveu o acervo. E os tempos são **desta** máquina, com três linhas de execução e modelos comprimidos.

## Vá além

1. Junte cada tema num texto só, de umas 300 palavras, e repita. O limite de entrada agora pesa?
2. Escreva dez perguntas com erros de digitação e nomes errados (“Juritti”). Quem resiste melhor?
3. Tire os prefixos do `e5` em `vetores.py` e meça o prejuízo.
