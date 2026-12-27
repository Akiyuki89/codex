> [!definicao]
>
> O **coletor de lixo** (*garbage collector*, ou GC) é a parte da Lua que descobre quais valores **ninguém mais alcança** e devolve a memória deles. Você cria tabelas e textos à vontade e não precisa apagar nada à mão.

> [!analogia] O garçom que recolhe a mesa
>
> Ele passa pelo salão e recolhe os pratos **de quem já foi embora**. Prato de cliente sentado, ele não toca. Ele não fecha o restaurante para limpar tudo: recolhe um pouco a cada volta. E se alguém deixou o casaco na cadeira, ele acha que a mesa ainda está ocupada.

```animacao
garcom-que-recolhe-lua
```

## Quando algo vira lixo

**Uma tabela vira lixo**

```fluxo
Uma variável aponta para a tabela
A variável recebe nil, ou o bloco termina
Ninguém mais aponta para a tabela
Numa das próximas voltas, o coletor devolve a memória
```

O que decide é o **alcance**: partindo das globais e das variáveis em uso, dá para chegar até o valor? Se dá, ele vive. Duas tabelas que só apontam uma para a outra viram lixo juntas, sem problema.

## Ver acontecer

```lua
local function memoria()
  collectgarbage()
  return math.floor(collectgarbage("count"))
end

local antes = memoria()
local lista = {}
for i = 1, 100000 do lista[i] = { i } end
local cheio = memoria()

lista = nil
local depois = memoria()

print(cheio - antes > 1000, depois - antes < 100)
```

```text
true    true
```

- `collectgarbage("count")` diz quantos **kilobytes** estão em uso.
- `collectgarbage()`, sem nada, faz uma coleta **completa** agora.

A lista ocupou bem mais que mil kilobytes. Quando a única variável que a alcançava virou `nil`, quase tudo voltou.

## Os dois modos

| Modo | Como trabalha | Bom para |
| --- | --- | --- |
| **Incremental** | Examina tudo, em passos pequenos | Uso geral |
| **Geracional** | Examina mais vezes o que é **novo**, porque a maioria das coisas morre cedo | Programas que criam muitos objetos de vida curta |

```lua
print(collectgarbage("generational"))
print(collectgarbage("incremental"))
```

```text
generational
generational
```

Cada chamada devolve o modo **anterior**. O comando `lua` já começa no geracional. Um programa que embute a Lua costuma começar no incremental. O geracional existe desde a 5.4, e na 5.5 até as coletas grandes dele são feitas aos poucos.

## Vazamento em Lua

O coletor não falha. Quem segura a memória é **uma referência esquecida**: o casaco na cadeira.

```lua
historico = {}

local function atender(pedido)
  historico[#historico + 1] = pedido -- só cresce
end

for i = 1, 3 do atender({ id = i }) end
print(#historico)
```

```text
3
```

Num servidor ligado por semanas, essa tabela engole tudo. Os suspeitos de sempre:

- [ ] Uma tabela global que só recebe itens.
- [ ] Um cache sem limite. Veja [tabelas fracas](/conceitos/tabelas-fracas-em-lua).
- [ ] Um *callback* registrado e nunca removido.

> [!sim] Deixe o coletor trabalhar
>
> Na imensa maioria dos programas, a melhor regulagem é nenhuma. Use `local`, e o que não serve mais sai de cena sozinho no fim do bloco.

> [!nao] Não chame collectgarbage() no laço
>
> A coleta completa examina **toda** a memória. Chamada a cada volta, transforma um programa rápido num lento. Boa ocasião: na troca de fase de um jogo, quando ninguém nota uma pausa.

> [!atencao] Os botões mudaram na 5.5
>
> Para ajustar o ritmo, a 5.5 usa `collectgarbage("param", "pause", 200)`. Na 5.4, os números iam junto do nome do modo, como em `collectgarbage("incremental", 200, 100)`. Código antigo que regula o coletor precisa ser revisto.
