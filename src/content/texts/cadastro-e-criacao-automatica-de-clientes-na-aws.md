> [!definicao]
>
> Quando uma empresa assina o seu SaaS, várias coisas precisam nascer: o registro, a primeira pessoa, a pasta, o limite do plano e, às vezes, um banco. Fazer à mão funciona para dez clientes. Este artigo mostra como virar um **processo automático** que aguenta cair no meio.

> [!analogia] O check-in do hotel
>
> Conferir o nome, cobrar, gravar o cartão, avisar a limpeza, entregar a chave. Se a máquina de cartão falhar, a recepcionista **não recomeça do nome**: ela repete só o cartão. E a chave só é entregue quando tudo está pronto.

```animacao
check-in-do-hotel-aws
```

## Os passos

**Do pagamento ao convite**

```fluxo
Registrar | empresa com situação "criando"
Dados | pasta, chaves, ou um banco próprio se o plano pede
Limites | o que o plano permite
Primeira pessoa | criada no Cognito, com a empresa no cadastro
Conferir | entra como ela e faz uma leitura de teste
Ativar | situação "ativa", e o convite sai por e-mail
```

O registro vem **primeiro**, com "criando". Se tudo parar ali, existe uma linha dizendo que alguém pagou e está esperando. Um alarme conta quantas estão assim há mais de dez minutos.

## Repetir sem duplicar

O programa grava, em cada passo, que terminou. Ao ser chamado de novo, pula o que já fez. Aqui, o terceiro passo falha de propósito na primeira vez:

```py cadastro.py
import json, os

ARQ = "empresas.json"
ler = lambda: json.load(open(ARQ)) if os.path.exists(ARQ) else {}
def gravar(d): json.dump(d, open(ARQ, "w"))

falhas = {"limites": 1}                      # o serviço de limites cai uma vez
criados = []

def passo(nome):
    if falhas.get(nome, 0):
        falhas[nome] -= 1
        raise RuntimeError(f"{nome}: serviço fora do ar")
    criados.append(nome)

def cadastrar(empresa, plano):
    d = ler()
    e = d.setdefault(empresa, {"situacao": "criando", "plano": plano, "feitos": []})
    for nome in ("pasta", "chave", "limites", "pessoa", "teste"):
        if nome in e["feitos"]:
            print(f"  {nome:<8} já estava pronto")
            continue
        try:
            passo(nome)
        except RuntimeError as erro:
            print(f"  {nome:<8} FALHOU ({erro})")
            gravar(d)
            return e["situacao"]
        e["feitos"].append(nome)
        gravar(d)
        print(f"  {nome:<8} feito")
    e["situacao"] = "ativa"
    gravar(d)
    return e["situacao"]

for vez in (1, 2, 3):
    print(f"tentativa {vez}")
    print("  situação:", cadastrar("mercadinho-sol", "basico"))
print("\ncriados de verdade:", ", ".join(criados))
```

O resultado:

```text saída
tentativa 1
  pasta    feito
  chave    feito
  limites  FALHOU (limites: serviço fora do ar)
  situação: criando
tentativa 2
  pasta    já estava pronto
  chave    já estava pronto
  limites  feito
  pessoa   feito
  teste    feito
  situação: ativa
tentativa 3
  pasta    já estava pronto
  chave    já estava pronto
  limites  já estava pronto
  pessoa   já estava pronto
  teste    já estava pronto
  situação: ativa

criados de verdade: pasta, chave, limites, pessoa, teste
```

A terceira chamada é o aviso de pagamento que chegou **duas vezes**, e isso acontece. Nada foi criado de novo.

Na AWS, quem conduz é o [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions): ele guarda em que passo parou, tenta de novo com espera e mostra o desenho. O registro de "já feito" continua valendo, porque um passo pode terminar e a resposta se perder.

## Dois sistemas: o que vende e o que atende

| | Plano de controle | Plano da aplicação |
|---|---|---|
| Faz | cadastro, planos, cobrança, suspensão | o que o cliente usa |
| Quem acessa | o seu time e o site de vendas | os clientes |
| Se cair | ninguém novo entra | todos param |

Separe os dois. O cadastro fora do ar por uma hora é chato. O cadastro **derrubando** a aplicação, porque os dois dividem o banco, é grave.

## Cliente em silo: o passo demorado

Se o plano dá um banco próprio, a criação leva muitos minutos. Mostre "estamos preparando o seu ambiente", avise por e-mail e não deixe a tela esperando. Crie com a **mesma** definição em código usada por todos, e guarde a versão dela no registro: é como você sabe quem falta atualizar.

## Suspender e sair

```ramos
O que aconteceu com a assinatura?
Cartão recusado hoje -> avise, e não mude nada
Recusado há 15 dias -> só leitura, com um aviso na tela
Cancelou -> exporte os dados para a empresa, e marque a data de apagar
Passou o prazo do contrato e da lei -> apague, e registre que apagou
```

Apagar em um pool é mais difícil do que parece: há linhas no banco, arquivos, índices de busca, cache e cópias de segurança. Mantenha uma **lista** de lugares onde há dados de cliente, e faça do item novo na lista uma parte de cada recurso novo.

> [!atencao] O ajuste manual que ninguém lembra
>
> "Só para este cliente, aumentei o limite no console." Em seis meses, ninguém sabe por que a atualização falha só nele. Exceção também é **dado**: uma coluna no registro, lida pelo código, com data e motivo.
