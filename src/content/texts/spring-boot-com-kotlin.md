> [!definicao]
>
> O **Spring Boot** é a base de servidores mais usada no mundo Java. Você declara **o que** precisa, e ele monta e liga as peças: servidor web, JSON, banco, segurança. Ele aceita Kotlin oficialmente, e o código fica menor que em Java. Restam três diferenças entre as duas línguas, que dois plugins e um cuidado resolvem.

> [!analogia] O apartamento mobiliado
>
> Você recebe a chave e já há **geladeira, cama e internet**. No mesmo dia, faz o jantar. Se quiser outro sofá, troca o sofá, e o resto continua. O preço é que nem tudo ali foi você quem escolheu, e às vezes é preciso ler o **manual** para saber de onde vem um barulho.

```animacao
apartamento-mobiliado-kt
```

## Os plugins

```kotlin build.gradle.kts
plugins {
    kotlin("jvm") version "2.5.0"
    kotlin("plugin.spring") version "2.5.0"
    kotlin("plugin.jpa") version "2.5.0"
    id("org.springframework.boot") version "4.2.1"
}

dependencies {
    implementation(platform(org.springframework.boot.gradle.plugin.SpringBootPlugin.BOM_COORDINATES))
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("tools.jackson.module:jackson-module-kotlin")
    implementation("org.jetbrains.kotlin:kotlin-reflect")
    runtimeOnly("com.h2database:h2")
    testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
}
```

Cada **starter** é um cômodo mobiliado. `webmvc` traz o servidor e o JSON. `data-jpa`, o banco. O site **start.spring.io** monta esse arquivo para você: escolha Kotlin na primeira opção.

## A API

```kotlin Passeador.kt
@SpringBootApplication
class Passeador

fun main(args: Array<String>) {
    runApplication<Passeador>(*args)
}

@Entity
class Passeio(
    var cao: String,
    var minutos: Int,
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
)

interface Passeios : JpaRepository<Passeio, Long> {
    fun findByCaoOrderByIdDesc(cao: String): List<Passeio>
}

data class NovoPasseio(
    @field:NotBlank val cao: String,
    @field:Min(10) @field:Max(180) val minutos: Int,
)

data class PasseioResposta(val id: Long, val cao: String, val minutos: Int)

@Service
class Agenda(private val passeios: Passeios) {
    @Transactional
    fun marcar(novo: NovoPasseio): PasseioResposta =
        passeios.save(Passeio(novo.cao, novo.minutos)).resposta()

    fun achar(id: Long): PasseioResposta? = passeios.findByIdOrNull(id)?.resposta()

    fun doCao(cao: String): List<PasseioResposta> =
        passeios.findByCaoOrderByIdDesc(cao).map { it.resposta() }

    private fun Passeio.resposta() = PasseioResposta(checkNotNull(id), cao, minutos)
}

@RestController
@RequestMapping("/passeios")
class PasseiosController(private val agenda: Agenda) {
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun marcar(@Valid @RequestBody novo: NovoPasseio) = agenda.marcar(novo)

    @GetMapping("/{id}")
    fun achar(@PathVariable id: Long) =
        agenda.achar(id) ?: throw ResponseStatusException(HttpStatus.NOT_FOUND)

    @GetMapping
    fun doCao(@RequestParam cao: String) = agenda.doCao(cao)
}
```

As peças, uma a uma:

- **`@Entity`** é uma linha da tabela.
- **`Passeios`** é só uma interface. O Spring escreve a classe, e tira a consulta do **nome** da função: `findByCaoOrderByIdDesc`.
- **`NovoPasseio`** é o que chega, e **`PasseioResposta`** é o que sai. A entidade não aparece para fora.
- **`@Service`** guarda a regra. A `Agenda` pede os `Passeios` no **construtor**, e o Spring os entrega. Não é preciso `@Autowired`.
- **`@Transactional`** faz tudo dar certo junto ou nada mudar.
- **`@RestController`** liga endereços a funções.
- **`?: throw`** fecha a conta: não achou, 404.

```bash Terminal
curl -X POST localhost:8080/passeios -H 'Content-Type: application/json' -d '{"cao":"Rex","minutos":40}'
curl 'localhost:8080/passeios?cao=Rex'
curl -X POST localhost:8080/passeios -H 'Content-Type: application/json' -d '{"minutos":40}'
```

```text
{"id":1,"cao":"Rex","minutos":40} [201]
[{"id":1,"cao":"Rex","minutos":40}] [200]
{"timestamp":"2026-12-28T16:14:24.715Z","status":400,"error":"Bad Request","path":"/passeios"} [400]
```

O último esqueceu o cão. Não houve `if`: como `cao` é `String`, e não `String?`, o módulo de Kotlin do Jackson recusa o JSON.

## As três armadilhas

**1. A classe é final.** Para abrir e fechar a transação em volta de `marcar`, o Spring cria uma **subclasse** da `Agenda`. Em Kotlin, a classe é fechada por padrão. Sem o `plugin.spring`, o servidor não sobe:

```text
org.springframework.aop.framework.AopConfigException: Could not generate CGLIB subclass of class passeador.Agenda
Caused by: java.lang.IllegalArgumentException: Cannot subclass final class passeador.Agenda
```

O plugin **abre** sozinho as classes com anotações do Spring, como `@Service` e `@Configuration`. O resto continua fechado.

**2. Falta o construtor sem parâmetros.** Ao ler do banco, o Hibernate cria o objeto **primeiro** e preenche depois. O nosso construtor exige `cao` e `minutos`. O `plugin.jpa` acrescenta um construtor escondido, que só o Hibernate enxerga. Sem ele, gravar funciona, e **ler** quebra:

```text
org.springframework.orm.jpa.JpaSystemException: No default constructor for entity 'passeador.Passeio'
```

**3. `data class` como entidade.** Compila e parece natural, mas a `data class` compara **todos** os campos, e o `id` muda ao salvar. O objeto some de dentro de um `Set`, e o `toString` pode sair buscando no banco tudo o que está ligado a ele. Use classe comum na entidade e `data class` no que entra e sai.

## Validação e o alvo da anotação

`@Min(10) val minutos` poderia valer para o parâmetro, para o campo ou para a leitura da propriedade. O **`@field:`** diz com todas as letras: no campo, que é onde a validação olha. O `@Valid`, no controlador, é o que manda conferir.

## Testar

```kotlin PasseiosTest.kt
@SpringBootTest
@AutoConfigureMockMvc
class PasseiosTest(@param:Autowired private val mvc: MockMvc) {
    @Test
    fun `marca e encontra o passeio`() {
        mvc.post("/passeios") {
            contentType = MediaType.APPLICATION_JSON
            content = """{"cao":"Rex","minutos":40}"""
        }.andExpect {
            status { isCreated() }
            jsonPath("$.cao") { value("Rex") }
        }
        mvc.get("/passeios?cao=Rex").andExpect { jsonPath("$.length()") { value(1) } }
    }
}
```

O `mvc.post { }.andExpect { }` é uma [DSL em Kotlin](/conceitos/criar-uma-dsl-em-kotlin) que o próprio Spring oferece. O pedido passa pelo caminho todo, da rota ao banco em memória, sem abrir porta.

## Coroutines

Uma função do controlador pode ser `suspend`, e pode devolver um `Flow`. Isso rende quando o caminho **inteiro** não bloqueia, com `WebClient` e R2DBC. Com JPA, o banco bloqueia de qualquer jeito. Aí, código comum sobre **threads virtuais** (`spring.threads.virtual.enabled=true`) dá mais resultado com menos mudança.

> [!nao] `lateinit var` para receber dependências
>
> `@Autowired lateinit var passeios: Passeios` funciona e esconde o que a classe precisa. No teste, a falha aparece só na hora de usar. Pelo construtor, a classe não nasce sem o que precisa, e os campos ficam `val`.

> [!atencao] O “manual” da casa
>
> Quando algo aparece ligado e ninguém sabe por quê, suba com `--debug`: o Spring Boot imprime o que configurou sozinho e o motivo. E desligue o `spring.jpa.open-in-view`, que vem ligado e deixa consultas ao banco acontecerem depois de a sua função terminar.
