> [!definicao]
>
> ***Adware*** é o programa que **mostra anúncios** ou desvia o navegador para ganhar por clique, sem consentimento claro. Antivírus costumam chamá-lo de **PUP** (*potentially unwanted program*), programa potencialmente indesejado.

> [!analogia] O rádio que ninguém consegue desligar
>
> Veio de brinde com a geladeira. Toca propaganda o dia todo, no volume que quer. Irrita, e só. Até alguém reparar que ele também escuta o que se fala na cozinha.

```animacao
radio-que-nao-desliga
```

## Por que levar a sério

| Parece | Pode ser |
| --- | --- |
| página inicial trocada | todo o seu histórico de buscas indo a um estranho |
| anúncio no meio do site | anúncio que leva a um [*trojan*](/conceitos/trojan) |
| extensão de cupons | leitura de tudo o que você digita em lojas |
| “só um aviso” | notificações de golpe, com cara de antivírus |

E é sinal de que **algo** conseguiu ser instalado ali. O próximo pode ser pior.

## Como chega

- instalador grátis com caixas já marcadas (“instalar também…”);
- sites que pedem para “permitir notificações” e usam isso para sempre;
- extensão útil **vendida** a outro dono, que publica uma versão nova;
- aplicativos de lanterna, papel de parede e afins.

O terceiro caso é traiçoeiro. A pessoa instalou algo bom há dois anos. A atualização automática trouxe o resto.

## Ler as permissões

Uma extensão declara o que quer em um arquivo, o `manifest.json`. A combinação diz muito:

```json bloco-de-notas.json
{"name": "Bloco de notas", "permissions": ["storage"], "host_permissions": []}
```

```json cupons.json
{"name": "Cupons fáceis", "permissions": ["storage", "tabs", "cookies", "webRequest"],
 "host_permissions": ["<all_urls>"]}
```

```json dicionario.json
{"name": "Dicionário", "permissions": ["contextMenus", "storage"],
 "host_permissions": ["https://dicionario.example/*"]}
```

```py extensoes.py
import json
import sys

FORTE = {"cookies": "lê sessões abertas", "webRequest": "vê os pedidos de rede", "history": "lê o histórico",
         "tabs": "vê os endereços abertos", "nativeMessaging": "fala com programas do computador",
         "debugger": "controla páginas", "clipboardRead": "lê o que você copiou"}

for arq in sys.argv[1:]:
    m = json.load(open(arq))
    tudo = any(h in ("<all_urls>", "*://*/*", "https://*/*") for h in m.get("host_permissions", []))
    fortes = [FORTE[p] for p in m.get("permissions", []) if p in FORTE]
    nota = "REVER" if tudo and fortes else "olhar" if tudo or fortes else "ok"
    print(f"{nota:<6} {m['name']:<16} {'em TODOS os sites; ' if tudo else ''}{'; '.join(fortes)}")
```

O resultado:

```text saída
ok     Bloco de notas   
REVER  Cupons fáceis    em TODOS os sites; vê os endereços abertos; lê sessões abertas; vê os pedidos de rede
ok     Dicionário       
```

Permissão ampla não prova má intenção. Um bloqueador de anúncios precisa mesmo ver todas as páginas. A pergunta é se ela **combina** com a função. Cupons não precisam ler sessões.

## Faxina

1. **Extensões:** tire todas que não usa. Das que ficam, limite a “ao clicar” ou a sites específicos.
2. **Notificações:** nas configurações do navegador, apague os sites autorizados que não reconhece.
3. **Página inicial e buscador:** volte ao que era.
4. **Programas instalados:** ordene por data e olhe o dia em que começou.
5. **Redefinir o navegador**, se continuar.
6. **Voltou sozinho?** Há algo no sistema que o coloca de novo. Trate como [infecção](/conceitos/o-que-fazer-se-for-infectado).

O navegador sincroniza extensões entre aparelhos. Limpar só o computador pode trazer tudo de volta pelo celular ou por outra máquina.

## Na escola

- [ ] Lista de extensões permitidas, aplicada por política do navegador.
- [ ] Notificações de sites desligadas por padrão.
- [ ] Bloqueador de anúncios instalado pela equipe.
- [ ] Pessoas sem poder para instalar programas.
- [ ] Inventário mensal de extensões, comparado ao anterior.

A última linha pega a extensão que mudou de dono: a permissão **aumentou** de um mês para o outro.

## Reconhecer de fora

- muitos pedidos a redes de anúncio desconhecidas;
- a mesma extensão rara em várias máquinas no mesmo dia;
- buscas passando por um endereço intermediário.

> [!nao] Extensões inventadas
>
> Os três arquivos foram escritos para o exemplo. Em uma extensão real, o arquivo fica na pasta do perfil do navegador.

> [!atencao] A regra dos trinta dias
>
> Não lembra a última vez que usou uma extensão? Remova. Reinstalar leva dez segundos, no dia em que fizer falta.

## Fontes

- [Chrome: permissões de extensões](https://developer.chrome.com/docs/extensions/reference/permissions-list)
- [ATT&CK T1176: extensões](https://attack.mitre.org/techniques/T1176/)
