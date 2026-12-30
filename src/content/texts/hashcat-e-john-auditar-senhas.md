> [!definicao]
>
> **Hashcat** e **John the Ripper** são programas que, a partir de **resumos** (*hashes*) de senhas, testam candidatas até achar a que produz o mesmo resumo. Empresas os usam, com autorização, para medir a força das próprias senhas.

> [!analogia] O concurso da ponte de palitos
>
> Cada grupo monta a sua com palitos de sorvete. No fim, a professora vai pendurando pesos até quebrar. Ninguém quer destruir pontes. Quer saber quantos quilos cada desenho aguenta, antes que alguém passe por cima.

```animacao
ponte-de-palitos
```

## Por que não há limite de tentativas

Na tela de entrada, o servidor conta erros e faz esperar. Aqui não há servidor. Quem tem uma **cópia** do banco testa no próprio computador, com placas de vídeo, pelo tempo que quiser. A única defesa que sobra é a que já estava **dentro** do banco: como a senha foi guardada.

## O preço de uma tentativa

Meça você. Quanto tempo leva calcular **um** resumo, em cada método?

```py preco.py
import hashlib
import time

SENHA, SAL = b"senha de teste", b"sal-de-16-bytes!"
METODOS = {
    "md5": lambda: hashlib.md5(SAL + SENHA).digest(),
    "sha256": lambda: hashlib.sha256(SAL + SENHA).digest(),
    "pbkdf2 (600 mil voltas)": lambda: hashlib.pbkdf2_hmac("sha256", SENHA, SAL, 600_000),
    "scrypt (128 MB)": lambda: hashlib.scrypt(SENHA, salt=SAL, n=2**17, r=8, p=1, maxmem=2**28),
}
base = None
for nome, f in METODOS.items():
    n, t0 = 0, time.perf_counter()
    while time.perf_counter() - t0 < 0.6 or n < 3:
        f()
        n += 1
    custo = (time.perf_counter() - t0) / n
    base = base or custo
    grandeza = len(str(round(custo / base))) - 1
    print(f"{nome:<25} cerca de {'1 vez' if custo / base < 10 else '10^' + str(grandeza) + ' vezes'} o preço do md5")
```

O resultado:

```text saída
md5                       cerca de 1 vez o preço do md5
sha256                    cerca de 1 vez o preço do md5
pbkdf2 (600 mil voltas)   cerca de 10^5 vezes o preço do md5
scrypt (128 MB)           cerca de 10^5 vezes o preço do md5
```

Os dois últimos custam da ordem de **cem mil vezes** mais. Você paga uma vez por entrada, e nem percebe. Quem testa paga em **cada** candidata. O scrypt e o Argon2 ainda ocupam memória, o que atrapalha as placas de vídeo.

## Quanto dura uma senha?

Uma máquina boa testa dezenas de bilhões de MD5 por segundo. Com um método lento, alguns milhares. A conta:

```py dura.py
POR_SEGUNDO = {"md5": 1e11, "argon2id": 1e4}
SENHAS = {
    "8 letras minúsculas": 26**8,
    "8 com tudo (94 símbolos)": 94**8,
    "12 letras minúsculas": 26**12,
    "5 palavras sorteadas": 7776**5,
}

def humano(s):
    for nome, v in (("anos", 31_557_600), ("dias", 86_400), ("horas", 3600)):
        if s >= v:
            q = s / v
            return f"{q:.0f} {nome}" if q < 1e4 else f"10^{len(str(int(q))) - 1} {nome}"
    return "menos de 1 hora"

print(f"{'senha sorteada':<27}{'md5':<18}argon2id")
for nome, total in SENHAS.items():
    a, b = (humano(total / 2 / v) for v in POR_SEGUNDO.values())
    print(f"{nome:<27}{a:<18}{b}")
```

O resultado:

```text saída
senha sorteada             md5               argon2id
8 letras minúsculas        menos de 1 hora   121 dias
8 com tudo (94 símbolos)   8 horas           9658 anos
12 letras minúsculas       6 dias            10^5 anos
5 palavras sorteadas       5 anos            10^7 anos
```

Duas leituras. **Descendo**, o tamanho ganha de símbolos. **Para a direita**, guardar bem salva até senha mediana.

E a palavra mais importante está no título da coluna: **sorteada**. A tabela só vale para senhas ao acaso. `Escola@2026` tem onze caracteres com tudo dentro e cai em segundos, porque essas ferramentas não vão de letra em letra. Começam por senhas já vazadas e pelas variações que as pessoas costumam fazer.

## Auditar, com cuidado

Medir as senhas da própria organização é possível e delicado:

- [ ] autorização **escrita** da direção, com encarregado de dados ciente;
- [ ] máquina isolada, disco cifrado, apagada no fim;
- [ ] resultado só em **números**: “12% caíram em uma hora”;
- [ ] **ninguém** lê as senhas, nem quem audita. Só a lista de contas que devem trocar;
- [ ] uma pessoa executa, outra acompanha.

Senhas são dado pessoal, e revelam mais do que parecem: nome de filho, religião, apelido.

## O que substitui a auditoria

Para quase todo mundo, há algo melhor e sem risco:

1. **Recusar** na criação as que já vazaram, com o truque dos [cinco caracteres](/conceitos/ataques-a-senhas-e-credential-stuffing).
2. **Exigir tamanho**, aceitar frases, permitir colar.
3. **Trocar o método** de guardar na próxima entrada da pessoa.
4. **MFA e passkey**. Uma passkey não deixa resumo nenhum para testar.

No Active Directory, a Proteção de Senha do Entra bloqueia uma lista de palavras, inclusive o nome da escola e do time da cidade.

## Perceber

O teste em si é invisível, porque acontece longe. O que se vê é o **antes**: alguém copiando o banco, lendo `/etc/shadow`, pedindo a [replicação do domínio](/conceitos/eventos-do-windows-que-importam) sem ser controlador. É ali que o alarme precisa estar.

> [!nao] Medido, sem quebrar nada
>
> Rodei apenas o cálculo de resumos de uma frase conhecida, e contas. As ferramentas não foram instaladas. As velocidades da segunda tabela são ordens de grandeza.

> [!atencao] Uma pergunta ao desenvolvedor
>
> “Como guardamos senhas?” Se a resposta tiver MD5, SHA-1 ou SHA-256 puro, o conserto vale mais do que qualquer regra de complexidade.

## Fontes

- [OWASP: guardar senhas](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)
