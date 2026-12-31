> [!definicao]
>
> Atualizar o MongoDB tem **dois** momentos: trocar o **programa** e, depois, liberar o **formato novo** dos dados. Esse segundo passo é a **FCV** (*feature compatibility version*).

> [!analogia] Mudança de casa com período de teste
>
> Você já dorme na casa nova, mas ainda **não entregou a chave** da antiga. Goteira? Volta. Só depois de uma semana, com tudo certo, entrega. Dali em diante, não há volta.

```animacao
chave-da-casa-antiga-mongodb
```

## Os degraus

**Uma versão grande de cada vez**

```fluxo
6.0 -> 7.0 -> 8.0 -> 9.0
```

Não dá para ir da 6 à 8 direto. E, antes de cada degrau, a FCV precisa estar na versão **atual**.

## Vendo acontecer

Da 6 para a 7, com os mesmos dados:

```bash subir.sh
docker rm -f banco > /dev/null 2>&1
docker run -d --name banco -v dados:/data/db mongo:$1 > /dev/null
until docker exec banco mongosh --quiet --eval 1 > /dev/null 2>&1; do sleep 0.5; done
docker exec banco mongosh loja --quiet --eval '
  const f = db.adminCommand({ getParameter: 1, featureCompatibilityVersion: 1 }).featureCompatibilityVersion.version;
  print("programa", db.version().slice(0, 3), "| formato", f, "| pedidos", db.pedidos.countDocuments())'
```

```bash
bash subir.sh 6
docker exec banco mongosh loja --quiet --eval 'db.pedidos.insertMany([{}, {}, {}]).acknowledged' > /dev/null
docker stop -t 30 banco > /dev/null
bash subir.sh 7
echo "agora, a confirmação:"
docker exec banco mongosh --quiet --eval 'db.adminCommand({ setFeatureCompatibilityVersion: "7.0", confirm: true }).ok'
docker stop -t 30 banco > /dev/null
bash subir.sh 7
```

```text saída
programa 6.0 | formato 6.0 | pedidos 0
programa 7.0 | formato 6.0 | pedidos 3
agora, a confirmação:
1
programa 7.0 | formato 7.0 | pedidos 3
```

Na segunda linha, o programa já é o 7, e o formato ainda é o 6: é o **período de teste**. Nesse estado, dá para voltar.

E se eu tentasse pular da 6 para a 8?

```bash
docker run --rm -v dados:/data/db mongo:8 | jq -r 'select(.s == "F") | .attr.error' | head -1
```

```text saída
UPGRADE PROBLEM: Found an invalid featureCompatibilityVersion document (ERROR: Location4926900: Invalid featureCompatibilityVersion document in admin.system.version: { _id: "featureCompatibilityVersion", version: "6.0" }. See https://docs.mongodb.com/master/release-notes/8.0-compatibility/#feature-c
```

Ele se recusa a abrir. Os dados não foram estragados: suba a versão certa.

## O roteiro, na réplica

1. **Leia** as notas da versão, na parte "mudanças que quebram".
2. Atualize os **drivers** e publique. Confira na tabela de compatibilidade.
3. **Backup** testado.
4. Repita tudo em um ambiente de testes, com uma cópia dos dados.
5. Um secundário: desligue, troque o pacote, ligue, espere alcançar. Depois o outro.
6. `rs.stepDown()`, e atualize o antigo primário.
7. Espere **alguns dias**.
8. Só então, a FCV.

No Docker, é trocar a etiqueta. No Linux, o pacote. No Atlas, um botão, e ele faz os passos 5 e 6.

```ramos
Qual versão usar?
Quero ficar anos sem mexer -> A grande mais recente que já tenha alguns meses
Correções (8.0.4 para 8.0.12) -> Sempre, e logo. Têm falhas de segurança resolvidas
Versão sem suporte -> Planeje já. Falha nova não será corrigida
```

> [!nao] Confirmar a FCV no mesmo dia
>
> Se um problema aparece na semana seguinte, voltar passa a exigir restaurar um backup. Não há pressa: o sistema funciona bem com a FCV antiga. Você só não usa as novidades.

> [!atencao] `mongo:latest` é uma armadilha
>
> Um dia, o servidor reinicia e baixa uma versão grande nova, por cima dos seus dados. Escreva a versão: `mongo:8.0`.
