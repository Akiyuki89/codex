> [!definicao]
>
> **Criptografia autenticada**, ou **AEAD**, junta duas proteções em uma operação: ninguém **lê** sem a chave, e ninguém **altera** sem ser descoberto. As duas mais usadas são **AES-GCM** e **ChaCha20-Poly1305**.

> [!analogia] O pote que faz “toc”
>
> O pote de geleia novo tem uma tampa que faz **“toc”** quando você abre. Se não fez, alguém abriu antes: **não coma**. E o rótulo diz “morango, lote 12”. Se você acha uma tampa de morango em um pote de pimenta, também desconfia. O vidro protege a geleia. O **toc** e o **rótulo** protegem você.

```animacao
pote-que-faz-toc-cy
```

## O que entra e o que sai

| Parte | Segredo? | Para que serve |
| --- | --- | --- |
| Chave | **Sim** | Fechar e abrir |
| Número único, o *nonce* | Não | Fazer cada pacote sair diferente |
| Texto | Sim | O que você quer guardar |
| Dados associados | Não, mas são conferidos | Dizer **a que** o pacote pertence |
| Selo, 16 bytes | Não | Denunciar qualquer mudança |

## A ficha certa, na linha certa

Imagine que alguém com acesso ao banco **copie** a ficha cifrada de um aluno para a linha de outro. A chave é a mesma. Sem cuidado, ela abre, e a enfermaria lê a alergia errada.

Os dados associados resolvem:

```py autenticada.py (trecho)
def guarda(aluno: str, texto: str) -> bytes:
    numero_unico = os.urandom(12)
    return numero_unico + AESGCM(chave).encrypt(numero_unico, texto.encode(), aluno.encode())


def abre(aluno: str, pacote: bytes) -> str:
    return AESGCM(chave).decrypt(pacote[:12], pacote[12:], aluno.encode()).decode()
```

O identificador do aluno entra na conta do selo. Abrindo na linha dele, e depois na linha de outro:

```text
aluno 1: alergia a amendoim
aluno 2: a ficha não é desta linha, não abre
bytes: 18 de texto, 46 guardados
```

O pacote ficou 28 bytes maior: 12 do número único e 16 do selo. É o preço da conferência.

## A regra de ouro: nunca repetir

Com a mesma chave, o número único **não pode se repetir**. No GCM, uma repetição permite comparar as duas mensagens e enfraquece o próprio selo.

| Jeito de gerar | Quando serve |
| --- | --- |
| **Sorteado**, 12 bytes | O comum. Troque a chave antes de 2³² mensagens |
| **Contador** | Um só programa gravando, que nunca volta atrás |
| **Fixo no código** | Nunca |

O limite de 2³², cerca de 4 bilhões, vem da [NIST SP 800-38D](https://csrc.nist.gov/pubs/sp/800/38/d/final). E cuidado com o contador em máquina virtual: voltar um [snapshot](/conceitos/snapshots-voltar-no-tempo) faz o contador **voltar também**.

## Qual das duas?

Medimos as duas no mesmo computador, com blocos de 1 MB:

| Cifra | Velocidade |
| --- | --- |
| AES-256-GCM | 6.309 MB/s |
| ChaCha20-Poly1305 | 2.512 MB/s |

O AES ganhou porque o processador tem instruções próprias para ele. Em aparelhos sem essa ajuda, o ChaCha20 costuma ser mais rápido, e é mais fácil de escrever sem vazar tempo. As duas são boas. O [TLS 1.3](/conceitos/aperto-de-maos-do-tls-1-3) usa ambas.

## Quando a conferência falha

- [ ] O programa **para**, sem usar pedaço nenhum do texto
- [ ] A pessoa vê “não foi possível abrir”, sem detalhes
- [ ] O log registra qual item, quando e com qual versão de chave
- [ ] Muitas falhas seguidas geram um alerta

Uma falha isolada costuma ser disco com defeito ou chave trocada. Dezenas, em minutos, pedem investigação.

> [!nao] Ignorar o erro para “não travar”
>
> Um `try` que devolve o texto mesmo com o selo errado joga fora metade da proteção. Se o pacote não confere, ele **não existe**. Mostre o erro e busque o backup.

> [!atencao] O tamanho continua visível
>
> Um pacote de 20 bytes e outro de 20 mil contam coisas diferentes, mesmo fechados. “Sim” e “não” cifrados têm tamanhos diferentes. Quando isso importa, complete todos até um tamanho fixo.
