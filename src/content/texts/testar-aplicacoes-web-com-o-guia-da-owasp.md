> [!definicao]
>
> O **WSTG** (*Web Security Testing Guide*) é o guia aberto da OWASP para testar aplicações web. Cada item tem um código, um objetivo, uma forma de verificar e uma sugestão de correção.

> [!analogia] A camareira com a prancheta
>
> São quarenta quartos iguais. Quem confia na memória esquece a toalha do 27. Com a prancheta, cada quarto tem as mesmas doze linhas: lençol, toalha, sabonete, janela. O que ela não conseguiu ver fica anotado como “não entrei”, e não como “limpo”.

```animacao
prancheta-da-camareira
```

## As doze áreas

| Código | Área | Uma pergunta simples |
| --- | --- | --- |
| INFO | coleta de informação | o que o site conta sem precisar? |
| CONF | configuração | há painel ou arquivo esquecido? |
| IDNT | identidade | dá para descobrir quem tem conta? |
| ATHN | autenticação | há limite de tentativas? |
| ATHZ | autorização | vejo o que é de outro? |
| SESS | sessão | sair encerra mesmo? |
| INPV | validação de entrada | o texto vira comando? |
| ERRH | tratamento de erro | o erro mostra o que não devia? |
| CRYP | criptografia | tudo passa por TLS? |
| BUSL | regra de negócio | dá para pular uma etapa? |
| CLNT | lado do navegador | a página aceita script estranho? |
| APIT | APIs | a função escondida responde? |

A edição **estável** é a **4.2**. A 5.0 está em construção, e a versão “latest” do site muda sem aviso. No relatório, escreva sempre a versão junto do código, como `WSTG-v42-ATHZ-04`. Sem isso, daqui a dois anos ninguém sabe o que o número queria dizer.

## Usar como mapa de cobertura

O valor maior está em mostrar o que **não** foi visto:

```text cobertura.csv
area,itens,passou,falhou,nao_se_aplica
INFO,10,8,1,1
CONF,11,7,1,0
IDNT,5,4,1,0
ATHN,10,8,1,1
ATHZ,4,2,2,0
SESS,9,6,1,0
INPV,19,11,0,3
ERRH,2,2,0,0
CRYP,4,4,0,0
BUSL,9,2,0,0
CLNT,13,5,0,2
APIT,1,0,0,0
```

```py cobertura.py
import csv

for l in csv.DictReader(open("cobertura.csv")):
    n, ok, ruim, na = (int(l[c]) for c in ("itens", "passou", "falhou", "nao_se_aplica"))
    feito = ok + ruim + na
    falta = n - feito
    barra = "#" * round(10 * feito / n)
    print(f"{l['area']}  {barra:<10} {feito:>2}/{n:<2}" + (f"  falta {falta}" if falta else "") + (f"  FALHOU {ruim}" if ruim else ""))
```

O resultado:

```text saída
INFO  ########## 10/10  FALHOU 1
CONF  #######     8/11  falta 3  FALHOU 1
IDNT  ##########  5/5   FALHOU 1
ATHN  ########## 10/10  FALHOU 1
ATHZ  ##########  4/4   FALHOU 2
SESS  ########    7/9   falta 2  FALHOU 1
INPV  #######    14/19  falta 5
ERRH  ##########  2/2 
CRYP  ##########  4/4 
BUSL  ##          2/9   falta 7
CLNT  #####       7/13  falta 6
APIT              0/1   falta 1
```

Quem lê só as falhas acha que o problema é permissão. Quem lê a cobertura percebe que **regra de negócio** quase não foi testada, e a API, nada. É para lá que vai o próximo dia.

Os números são inventados, e as quantidades por área variam conforme a versão do guia.

## Um item, de perto

Pegue “encerrar a sessão”. O guia pede que sair **invalide** a sessão no servidor. Traduzido em passos de defesa:

1. Entre com a conta de teste e copie o seu cookie.
2. Saia.
3. Repita um pedido com o cookie antigo.
4. Esperado: recusa. Se responder como antes, o “sair” só apagou o cookie do navegador.

Observe o formato. Um objetivo, passos que qualquer pessoa repete, um **esperado**. Dá para virar teste automático na mesma tarde.

## O que automatizar

| Bom para máquina | Pede gente |
| --- | --- |
| cabeçalhos, TLS, cookies | regra de negócio |
| sair encerra a sessão | papéis combinados de forma estranha |
| conta A não lê dado de B | fluxo fora de ordem |
| erro sem detalhes | “isto faz sentido?” |

A terceira linha é a de maior retorno. Um teste que tenta, a cada versão, ler dado alheio **e espera 403** custa uma hora e nunca mais dorme.

## WSTG, ASVS e Top 10

- **[Top 10](/conceitos/owasp-top-10)**: do que ter medo. Para conversar.
- **[ASVS](/conceitos/requisitos-de-seguranca-e-asvs)**: o que o sistema **deve cumprir**. Para construir.
- **WSTG**: como **conferir**. Para testar.

Contrato que pede “teste do Top 10” está pedindo pouco. Peça cobertura do WSTG, com a lista do que ficou de fora.

## Limites

- [ ] Só em homologação ou com janela combinada.
- [ ] Contas de teste, dados inventados.
- [ ] Itens de carga e negação de serviço, só com conversa à parte.
- [ ] O guia cita exemplos de entrada maliciosa. Use os de menor efeito.

> [!nao] Tabela de exemplo
>
> A cobertura é fictícia. Os códigos das áreas seguem a edição 4.2. A Web Security Academy, da PortSwigger, tem laboratórios para quase todas elas.

> [!atencao] Doze tardes
>
> Uma área por semana, com duas pessoas, uma do desenvolvimento. Em três meses vocês têm um teste completo e um time que sabe o que o guia pergunta.

## Fontes

- [OWASP WSTG 4.2](https://owasp.org/www-project-web-security-testing-guide/v42/)
- [OWASP WSTG: página do projeto](https://owasp.org/www-project-web-security-testing-guide/)
