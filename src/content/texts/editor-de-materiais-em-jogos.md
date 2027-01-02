> [!definicao]
>
> Um **material** diz como uma superfície aparece: a cor, o brilho, a aspereza. Por baixo, é um **shader** (o programa de desenho) mais uma lista de **valores** para ele. O **editor de materiais** mostra esses valores como réguas e cores, aplica na hora e grava em um arquivo.

> [!analogia] O mostruário de tecidos
>
> Na loja de sofás há um caderno de **retalhos**. O vendedor não costura um sofá para cada cor: põe o retalho em cima e você vê. Gostou do verde, mas com menos brilho? Ele troca o retalho. No fim, anota na ficha: "**linho, verde 12, fosco**". A fábrica só precisa da ficha.

```animacao
mostruario-de-tecidos-cpp
```

## Perguntar ao shader

Escrever um painel para cada shader seria trabalho sem fim. Mas o programa compilado conhece os próprios ajustes: a OpenGL conta quantos *uniforms* ativos existem, com nome e tipo. O que ela não sabe é a **faixa** boa para a régua. Isso nós anotamos em um comentário:

```glsl tinta.frag
#version 330 core
out vec4 saida;
uniform vec3 cor;        // = 0.8 0.3 0.1
uniform float brilho;    // = 0.5 de 0 a 1
void main() { saida = vec4(cor + vec3(brilho * 0.2), 1.0); }
```

## O material

```cpp material.h
#pragma once
#define GL_GLEXT_PROTOTYPES
#include <array>
#include <fstream>
#include <map>
#include <regex>
#include <sstream>
#include <string>
#include <SDL3/SDL_opengl.h>
#include <nlohmann/json.hpp>

struct Ajuste { GLenum tipo = 0; std::array<float, 3> v{}; float minimo = 0, maximo = 1; };

class Material {
  GLuint programa = 0;
  std::string arquivo;
public:
  std::map<std::string, Ajuste> ajustes;
  std::string erro;
  explicit Material(std::string a) : arquivo(std::move(a)) { recompilar(); }

  bool recompilar() {
    std::stringstream texto;
    texto << std::ifstream(arquivo).rdbuf();
    const std::string frag = texto.str();
    const char* vert = "#version 330 core\nvoid main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);"
                       " gl_Position = vec4(p * 2.0 - 1.0, 0, 1); }";
    GLuint novo = glCreateProgram();
    char queixa[512] = "";
    for (auto [tipo, fonte] : {std::pair{GL_VERTEX_SHADER, vert}, {GL_FRAGMENT_SHADER, frag.c_str()}}) {
      GLuint s = glCreateShader(GLenum(tipo));
      glShaderSource(s, 1, &fonte, nullptr);
      glCompileShader(s);
      if (!queixa[0]) glGetShaderInfoLog(s, sizeof queixa, nullptr, queixa);
      glAttachShader(novo, s);
      glDeleteShader(s);
    }
    glLinkProgram(novo);                                      // falha também se algum shader falhou
    GLint ok = 0;
    glGetProgramiv(novo, GL_LINK_STATUS, &ok);
    if (!ok) {
      if (!queixa[0]) glGetProgramInfoLog(novo, sizeof queixa, nullptr, queixa);
      erro = std::string(queixa).substr(0, std::string(queixa).find('\n'));     // a primeira linha diz o principal
      glDeleteProgram(novo);
      return false;                                           // o antigo continua em uso
    }
    glDeleteProgram(programa);
    programa = novo;
    erro.clear();
    descobrir(frag);
    return true;
  }

  void usar() const {
    glUseProgram(programa);
    for (const auto& [nome, a] : ajustes) {
      GLint onde = glGetUniformLocation(programa, nome.c_str());
      if (a.tipo == GL_FLOAT) glUniform1f(onde, a.v[0]);
      if (a.tipo == GL_FLOAT_VEC3) glUniform3fv(onde, 1, a.v.data());
    }
  }
  nlohmann::json ficha() const {
    nlohmann::json j{{"shader", arquivo}};
    for (const auto& [nome, a] : ajustes) a.tipo == GL_FLOAT_VEC3 ? j["valores"][nome] = a.v : j["valores"][nome] = a.v[0];
    return j;
  }
private:
  void descobrir(const std::string& fonte) {
    auto velhos = std::exchange(ajustes, {});
    GLint quantos = 0;
    glGetProgramiv(programa, GL_ACTIVE_UNIFORMS, &quantos);
    for (GLuint i = 0; i < GLuint(quantos); ++i) {
      char nome[64]; GLint tamanho; Ajuste a;
      glGetActiveUniform(programa, i, sizeof nome, nullptr, &tamanho, &a.tipo, nome);
      std::smatch m;
      if (std::regex_search(fonte, m, std::regex(std::string(nome) + R"(;\s*//\s*=\s*([-\d. ]+)(?:de\s+(\S+)\s+a\s+(\S+))?)"))) {
        std::istringstream(m[1]) >> a.v[0] >> a.v[1] >> a.v[2];
        if (m[2].matched) { a.minimo = std::stof(m[2]); a.maximo = std::stof(m[3]); }
      }
      if (auto v = velhos.find(nome); v != velhos.end() && v->second.tipo == a.tipo) a.v = v->second.v;   // não perder o ajuste
      ajustes[nome] = a;
    }
  }
};
```

## O painel que se monta

```cpp editor.cpp
#include "material.h"
#include <SDL3/SDL.h>
#include <print>
#include "imgui.h"
#include "imgui_impl_null.h"

void painel(Material& m) {
  for (auto& [nome, a] : m.ajustes) {
    if (a.tipo == GL_FLOAT) ImGui::SliderFloat(nome.c_str(), a.v.data(), a.minimo, a.maximo, "%.2f");
    if (a.tipo == GL_FLOAT_VEC3) ImGui::ColorEdit3(nome.c_str(), a.v.data());
  }
  if (!m.erro.empty()) ImGui::TextWrapped("ERRO (usando o anterior): %s", m.erro.c_str());
}

int main() {
  SDL_Init(SDL_INIT_VIDEO);
  SDL_Window* janela = SDL_CreateWindow("Material", 64, 64, SDL_WINDOW_OPENGL | SDL_WINDOW_HIDDEN);
  SDL_GL_CreateContext(janela);
  GLuint vao;
  glGenVertexArrays(1, &vao), glBindVertexArray(vao);
  ImGui::CreateContext();
  ImGui_ImplNull_Init();
  ImGui::GetIO().IniFilename = nullptr;

  Material m("tinta.frag");
  auto mostrar = [&](const char* titulo) {
    std::println("== {}", titulo);
    std::fflush(stdout);
    ImGui_ImplNull_NewFrame();
    ImGui::NewFrame();
    ImGui::LogToTTY();
    painel(m);
    ImGui::LogFinish();
    ImGui::Render();
    m.usar();
    glDrawArrays(GL_TRIANGLES, 0, 3);                 // a amostra
    unsigned char p[4];
    glReadPixels(5, 5, 1, 1, GL_RGBA, GL_UNSIGNED_BYTE, p);
    std::println("\namostra: {} {} {}", p[0], p[1], p[2]);
  };
  auto trocar = [&](const std::string& de, const std::string& para) {       // faz o papel do editor de texto
    std::stringstream s;
    s << std::ifstream("tinta.frag").rdbuf();
    std::string t = s.str();
    t.replace(t.find(de), de.size(), para);
    std::ofstream("tinta.frag") << t;
    m.recompilar();
  };
  mostrar("shader aberto");
  m.ajustes["cor"].v = {0.1f, 0.6f, 0.2f};
  trocar("brilho * 0.2", "brilo * 0.2");
  mostrar("pintei de verde, e o shader ganhou um erro");
  trocar("brilo * 0.2", "brilho * 0.2 + sujeira");
  trocar("void main", "uniform float sujeira;   // = 0.1 de 0 a 1\nvoid main");
  mostrar("erro consertado, ajuste novo");
  std::ofstream("sofa.json") << m.ficha().dump(2);          // a ficha, para o jogo ler
  SDL_Quit();
}
```

```bash
g++ -std=c++23 -Wall -Wextra editor.cpp -o editor -limgui -lSDL3 -lGL && ./editor
```

```text saída
== shader aberto
{ 0.50 } brilho
{ 204 } {  77 } {  26 } cor

amostra: 230 102 51
== pintei de verde, e o shader ganhou um erro
{ 0.50 } brilho
{  26 } { 153 } {  51 } cor
ERRO (usando o anterior): 0:5(39): error: `brilo' undeclared

amostra: 51 179 76
== erro consertado, ajuste novo
{ 0.50 } brilho
{  26 } { 153 } {  51 } cor
{ 0.10 } sujeira

amostra: 76 204 102
```

Sem escrever uma linha de painel, o campo `sujeira` ganhou a sua régua. Com o erro, a amostra continuou verde, e a queixa da placa apareceu no painel. Ela vem do driver, e o texto muda de uma marca para outra. Este exemplo trata números e cores; uma textura pediria mais uma linha em `usar` e outra em `painel`.

> [!atencao] Uniform que some
>
> Se o shader declara um uniform e não o usa, o compilador o tira, e ele some da lista e do painel. O ajuste antigo se perderia ao salvar. Guarde na ficha também os valores que o shader atual não pediu.
