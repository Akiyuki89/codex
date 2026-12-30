> [!definicao]
>
> ***Password spraying*** é tentar **uma** senha provável em **muitas** contas, esperar, e tentar a próxima. Como cada conta erra só uma vez, o bloqueio por excesso de erros não dispara.

> [!analogia] O cadeado do ginásio
>
> Todos os armários do ginásio vêm com 0-0-0-0, e o aviso manda trocar. Quem tentar cem combinações em **um** armário chama atenção. Quem passar pelo corredor tentando 0-0-0-0 em **cada um**, com ar de quem procura o próprio, não chama. E uns três abrem.

```animacao
cadeado-do-ginasio
```

## Por que funciona em um domínio

- a lista de contas é [legível por qualquer uma delas](/conceitos/enumerar-o-dominio);
- a política de bloqueio também é. Quem ataca sabe quantas vezes pode errar;
- toda organização tem senhas de estação: nome da escola, ano, `@`.

Uma política que exige “maiúscula, número e símbolo” **produz** essas senhas. `Escola@2026` cumpre todas as regras.

## O bloqueio, com números

Vamos comparar a política com o ataque. Nada aqui tenta senha alguma: é aritmética.

```py politica.py
CONTAS = 800
for nome, limite, janela_min in [("bloqueia em 5, zera em 30 min", 5, 30), ("bloqueia em 3, zera em 60 min", 3, 60), ("bloqueia em 10, zera em 15 min", 10, 15)]:
    por_dia = (limite - 1) * (24 * 60 // janela_min)
    print(f"{nome:<32}{por_dia:>5} palpites por conta por dia sem bloquear ninguém")
print()
for fracas in (0.02, 0.005, 0):
    print(f"se {fracas:.1%} das {CONTAS} contas usam a senha do ano: {round(CONTAS * fracas)} abertas no PRIMEIRO palpite")
```

O resultado:

```text saída
bloqueia em 5, zera em 30 min     192 palpites por conta por dia sem bloquear ninguém
bloqueia em 3, zera em 60 min      48 palpites por conta por dia sem bloquear ninguém
bloqueia em 10, zera em 15 min    864 palpites por conta por dia sem bloquear ninguém

se 2.0% das 800 contas usam a senha do ano: 16 abertas no PRIMEIRO palpite
se 0.5% das 800 contas usam a senha do ano: 4 abertas no PRIMEIRO palpite
se 0.0% das 800 contas usam a senha do ano: 0 abertas no PRIMEIRO palpite
```

Apertar o bloqueio diminui os palpites, mas quem usa a senha óbvia precisa de **um**. E o aperto permite a qualquer aluno **bloquear a diretora** de propósito. O número que importa é o da segunda parte: quantas contas usam a senha óbvia. Leve-o a zero.

## Impedir a senha óbvia

O domínio aceita uma **lista de proibidas**. O *Entra Password Protection* funciona também nos controladores locais, com licença, e bloqueia variações. A lógica, em miniatura:

```py proibidas.py
TROCAS = str.maketrans("@430$1!", "aaeosii")
PROIBIDAS = {"escola", "portal", "senha", "mudar", "verao", "brasil"}

def avalia(senha, conta):
    limpa = senha.lower().translate(TROCAS)
    resto, achadas = limpa, []
    for p in sorted(PROIBIDAS | {conta}, key=len, reverse=True):
        if p in resto:
            achadas.append(p)
            resto = resto.replace(p, "#")
    pontos = len(resto)                                  # cada proibida vale 1 ponto só
    return ("aceita" if pontos >= 9 and len(senha) >= 12 else "RECUSA"), pontos, achadas

for s, c in [("Escola@2026", "ana"), ("3sc0l@Port@l!26", "ana"), ("Ana.Verao.2026", "ana"), ("trilho cabide sopa norte", "ana")]:
    print(f"{s:<26}{avalia(s, c)}")
```

O resultado:

```text saída
Escola@2026               ('RECUSA', 6, ['escola'])
3sc0l@Port@l!26           ('RECUSA', 5, ['portal', 'escola'])
Ana.Verao.2026            ('RECUSA', 8, ['verao', 'ana'])
trilho cabide sopa norte  ('aceita', 24, [])
```

A quarta é uma frase de palavras sorteadas, sem símbolo. É a melhor das quatro, e a mais fácil de lembrar.

Junte: tamanho mínimo maior (14, por exemplo), sem troca periódica forçada, e troca **imediata** se houver vazamento. É o que o NIST recomenda.

## E tirar o valor da senha

Mesmo certa, a senha não deveria bastar:

- [ ] MFA em tudo o que se alcança de fora: e-mail, VPN, portal;
- [ ] protocolos antigos que não pedem segundo fator, **desligados**;
- [ ] contas de serviço sem entrada interativa;
- [ ] contas paradas desativadas. São as que ninguém nota.

O que mais se pulveriza é o que está na internet. Uma página esquecida de e-mail antigo é a porta preferida.

## Perceber

| Evento | Onde | Mostra |
| --- | --- | --- |
| 4771, código 0x18 | controlador | senha errada pelo Kerberos |
| 4776 | controlador | conferência por NTLM, com erro |
| 4625 | a máquina alvo | entrada recusada |
| 4740 | controlador | conta bloqueada |

A conta certa é: **quantas contas diferentes erraram a partir da mesma origem?** O programa que faz isso, com janelas de tempo, está em [detectar força bruta e spraying](/conceitos/detectar-forca-bruta-e-password-spraying).

Acrescente duas pistas do domínio:

- erro em conta que **não existe** ou está desativada, em ordem alfabética;
- um **acerto** no meio dos erros, da mesma origem. Este é o alerta que importa.

## Se alguém acertou

**A conta que abriu**

```fluxo
Encerrar as sessões e trocar a senha
Ver o que a conta fez desde o acerto
Procurar a mesma origem em outras contas
Forçar troca para quem usa senha da lista
Fechar a porta por onde tentaram
```

- [ ] Lista de proibidas com nome da escola, da cidade, do time, do ano.
- [ ] Bloqueio moderado, sem esperar milagre dele.
- [ ] Alerta por contas distintas, testado.

Para o lado ofensivo, com alvo feito para isso, há laboratórios no TryHackMe e no Hack The Box.

> [!nao] Só contas
>
> Nenhuma senha foi tentada em sistema algum. A avaliação imita a **ideia** da ferramenta da Microsoft, com pontuação própria.

> [!atencao] Pergunte ao suporte
>
> “Qual senha vocês dão quando alguém esquece?” Se for sempre a mesma, essa é a primeira da lista de quem ataca. Sorteie, e obrigue a trocar no primeiro uso.

## Fontes

- [ATT&CK: password spraying](https://attack.mitre.org/techniques/T1110/003/)
- [Microsoft: proteção de senha do Entra](https://learn.microsoft.com/en-us/entra/identity/authentication/concept-password-ban-bad-on-premises)
- [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html)
