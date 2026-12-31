'use strict';

const path = require('path');
const fs = require('fs');
const assert = require('assert');

const DSL = require('@darabonba/parser');

let Generator = require('../lib/generator');
// const { release } = require('os');

function check(mainFilePath, outputDir, expectedDir, pkgInfo = {}, source) {
  // 将 cpp 配置展开到顶层
  const config = {
    outputDir,
    ...pkgInfo,
    header: pkgInfo.cpp && pkgInfo.cpp.header,
    namespace: pkgInfo.cpp && pkgInfo.cpp.namespace,
    release: pkgInfo.releases
  };
  
  const generator = new Generator(config);

  const dsl = source || fs.readFileSync(mainFilePath, 'utf8');
  const ast = DSL.parse(dsl, mainFilePath);
  generator.visit(ast);
  
  // 递归比对所有生成的文件（只比对 src 和 include 目录）
  function compareDir(relPath = '') {
    const actualDir = path.join(outputDir, relPath);
    const expectDir = path.join(expectedDir, relPath);
    
    if (!fs.existsSync(expectDir)) {
      // 如果期望目录不存在，跳过（允许只比对部分文件）
      return;
    }
    
    const expectFiles = fs.readdirSync(expectDir);
    
    for (const file of expectFiles) {
      const expectPath = path.join(expectDir, file);
      const actualPath = path.join(actualDir, file);
      const stat = fs.statSync(expectPath);
      
      if (stat.isDirectory()) {
        // 只比对 src 和 include 目录
        if (relPath === '' && file !== 'src' && file !== 'include') {
          continue;
        }
        // 递归比对子目录
        compareDir(path.join(relPath, file));
      } else {
        // 文件层面，只在 src 和 include 目录下比对
        if (relPath.startsWith('src') || relPath.startsWith('include')) {
          // 比对文件内容
          const expected = fs.readFileSync(expectPath, 'utf8');
          const actual = fs.readFileSync(actualPath, 'utf8');
          assert.deepStrictEqual(actual, expected, `File mismatch: ${path.join(relPath, file)}`);
        }
      }
    }
  }
  
  compareDir();
}

describe('new Generator', function() {
  it('must pass in outputDir', function () {
    assert.throws(function () {
      new Generator({});
    }, function(err) {
      assert.deepStrictEqual(err.message, 'Darafile -> cpp -> header should not empty, please add cpp option into Darafile.example:\n' +
      '"cpp": {"header": "darabonba/core.hpp", "namespace": "DARABONBA"}');
      return true;
    });
  });

  it('empty module should ok', function () {
    const outputDir = path.join(__dirname, 'output/empty');
    const mainFilePath = path.join(__dirname, 'fixtures/empty/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/empty/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/empty'), {
      pkgDir: path.join(__dirname, 'fixtures/empty'),
      ...pkg
    });
  });

  it('one model should ok', function () {
    const outputDir = path.join(__dirname, 'output/model');
    const mainFilePath = path.join(__dirname, 'fixtures/model/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/model/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/model'), {
      pkgDir: path.join(__dirname, 'fixtures/model'),
      ...pkg
    });
  });

  it('one api should ok', function () {
    const outputDir = path.join(__dirname, 'output/api');
    const mainFilePath = path.join(__dirname, 'fixtures/api/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/api/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/api'), {
      pkgDir: path.join(__dirname, 'fixtures/api'),
      ...pkg
    });
  });

  it('generated Callable/Async must be truly async and C++11-safe', function () {
    const clientCpp = fs.readFileSync(
      path.join(__dirname, 'fixtures/api/src/Client.cpp'), 'utf8');
    const clientHpp = fs.readFileSync(
      path.join(__dirname, 'fixtures/api/include/darabonba/test.hpp'), 'utf8');
    const complexCpp = fs.readFileSync(
      path.join(__dirname, 'fixtures/complex/src/Client.cpp'), 'utf8');

    // Callable returns the std::async future (discarding it would block).
    assert.ok(clientCpp.includes(
      'return std::async(std::launch::async, [this]() {'));
    assert.ok(!clientCpp.includes('packaged_task'));
    assert.ok(!/\bstd::async\([^;]*\);\s*\n\s*return task->get_future/.test(clientCpp));

    // Async uses detach + shared_ptr handler (no C++14 init-capture).
    assert.ok(clientCpp.includes(').detach();'));
    assert.ok(clientCpp.includes(
      'auto _asyncHandler = std::make_shared<HelloAsyncHandler>(std::move(handler));'));
    assert.ok(!clientCpp.includes('handler = std::move(handler)'));

    // Header indentation and Async param list are well-formed.
    assert.ok(clientHpp.includes(
      '      using HelloAsyncHandler = std::function<void(std::exception_ptr)>;\n' +
      '      void helloAsync(HelloAsyncHandler handler);'));
    assert.ok(complexCpp.includes(
      'void Client::Complex1Async(const ComplexRequest &request, const shared_ptr<Source> &sourceClient, Complex1AsyncHandler handler) {'));
    assert.ok(!complexCpp.includes('), Complex1AsyncHandler handler'));
  });

  it('alias should ok', function () {
    const outputDir = path.join(__dirname, 'output/alias');
    const mainFilePath = path.join(__dirname, 'fixtures/alias/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/alias/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/alias'), {
      pkgDir: path.join(__dirname, 'fixtures/alias'),
      ...pkg
    });
  });

  it('builtin should ok', function () {
    const outputDir = path.join(__dirname, 'output/builtin');
    const mainFilePath = path.join(__dirname, 'fixtures/builtin/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/builtin/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/builtin'), {
      pkgDir: path.join(__dirname, 'fixtures/builtin'),
      ...pkg
    });
  });

  it('one function should ok', function () {
    const outputDir = path.join(__dirname, 'output/function');
    const mainFilePath = path.join(__dirname, 'fixtures/function/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/function/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/function'), {
      pkgDir: path.join(__dirname, 'fixtures/function'),
      ...pkg
    });
  });

  it('const should ok', function () {
    const outputDir = path.join(__dirname, 'output/const');
    const mainFilePath = path.join(__dirname, 'fixtures/const/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/const/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/const'), {
      pkgDir: path.join(__dirname, 'fixtures/const'),
      ...pkg
    });
  });

  it('statements should ok', function () {
    const outputDir = path.join(__dirname, 'output/statements');
    const mainFilePath = path.join(__dirname, 'fixtures/statements/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/statements/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/statements'), {
      pkgDir: path.join(__dirname, 'fixtures/statements'),
      ...pkg
    });
  });

  it('import should ok', function () {
    const outputDir = path.join(__dirname, 'output/import');
    const mainFilePath = path.join(__dirname, 'fixtures/import/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/import/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/import'), {
      pkgDir: path.join(__dirname, 'fixtures/import'),
      ...pkg
    });
  });

  it('complex should ok', function () {
    const outputDir = path.join(__dirname, 'output/complex');
    const mainFilePath = path.join(__dirname, 'fixtures/complex/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/complex/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/complex'), {
      pkgDir: path.join(__dirname, 'fixtures/complex'),
      ...pkg
    });
    const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
    assert.ok(!generated.includes('productVersion'));
    assert.ok(!generated.includes('endpointSource'));
  });

  it('add annotation should ok', function () {
    const outputDir = path.join(__dirname, 'output/annotation');
    const mainFilePath = path.join(__dirname, 'fixtures/annotation/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/annotation/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/annotation'), {
      pkgDir: path.join(__dirname, 'fixtures/annotation'),
      ...pkg
    });
  });

  it('add comments should ok', function () {
    const outputDir = path.join(__dirname, 'output/comment');
    const mainFilePath = path.join(__dirname, 'fixtures/comment/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/comment/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/comment'), {
      pkgDir: path.join(__dirname, 'fixtures/comment'),
      ...pkg
    });
  });

  it('multi should ok', function () {
    const outputDir = path.join(__dirname, 'output/multi');
    const mainFilePath = path.join(__dirname, 'fixtures/multi/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/multi/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/multi'), {
      pkgDir: path.join(__dirname, 'fixtures/multi'),
      ...pkg
    });
  });

  it('tea should ok', function () {
    const outputDir = path.join(__dirname, 'output/tea');
    const mainFilePath = path.join(__dirname, 'fixtures/tea/main.tea');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/tea/Teafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/tea'), {
      pkgDir: path.join(__dirname, 'fixtures/tea'),
      ...pkg
    });
  });

  it('nested model and field conflict should ok', function () {
    const outputDir = path.join(__dirname, 'output/nested');
    const mainFilePath = path.join(__dirname, 'fixtures/nested/main.dara');
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/nested/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check(mainFilePath, outputDir, path.join(__dirname, 'fixtures/nested'), {
      pkgDir: path.join(__dirname, 'fixtures/nested'),
      ...pkg
    });
  });

  it('OpenAPI products should propagate release and endpoint source through the existing map', function () {
    const outputDir = path.join(__dirname, 'output/phase2');
    const pkgDir = path.join(__dirname, 'fixtures/phase2');
    const mainFilePath = path.join(pkgDir, 'main.dara');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
    check(mainFilePath, outputDir, path.join(pkgDir, 'expected'), { pkgDir, ...pkg });
    const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
    assert.ok(generated.includes(': OpenApiClient(config){'));
    assert.ok(generated.indexOf('OpenApiClient(config){') < generated.indexOf('userAgentMetadata_["productVersion"]'));
    assert.ok(generated.includes('this->_attributeMap.hasKey()'));
    assert.ok(generated.includes('this->_attributeMap.getKey()'));
    assert.ok(generated.includes('userAgentMetadata_["productVersion"] = DARABONBA_PRODUCT_VERSION;'));
    assert.ok(generated.includes('string endpointSource_ = this->_endpoint;'));
    assert.ok(generated.includes('this->_endpoint != endpointSource_ ? "l" : "p"'));
    assert.ok(generated.includes('this->_attributeMap.setKey(userAgentMetadata_);'));
    assert.ok(!generated.includes('_setUserAgentMetadata'));
    const cmake = fs.readFileSync(path.join(outputDir, 'CMakeLists.txt'), 'utf8');
    assert.ok(cmake.includes('project(alibabacloud_example VERSION "1.0.0" LANGUAGES CXX)'));
    assert.ok(cmake.includes('SOVERSION ${PROJECT_VERSION_MAJOR}'));
    assert.ok(cmake.includes('COMPATIBILITY SameMajorVersion'));
  });

  it('OpenAPI products should compare the final endpoint with the parent snapshot', function () {
    const outputDir = path.join(__dirname, 'output/phase2-product-shape');
    const pkgDir = path.join(__dirname, 'fixtures/phase2');
    const mainFilePath = path.join(pkgDir, 'main.dara');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
    check(mainFilePath, outputDir, pkgDir, { pkgDir, ...pkg },
      'import OpenApi;\nextends OpenApi;\ntype @endpoint = string\ntype @regionId = string\ntype @endpointRule = string\ntype @network = string\ntype @suffix = string\ntype @endpointMap = map[string]string\ninit(config: OpenApi.Config) { super(config); @endpoint = getEndpoint(\'ecs\', @regionId, @endpointRule, @network, @suffix, @endpointMap, @endpoint); }\nfunction getEndpoint(productId: string, regionId: string, endpointRule: string, network: string, suffix: string, endpointMap: map[string]string, endpoint: string): string { return endpoint; }');
    const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
    assert.ok(generated.includes('string endpointSource_ = this->_endpoint;'));
    assert.ok(generated.includes('this->_endpoint != endpointSource_'));
    assert.ok(generated.includes('userAgentMetadata_["endpointSource"]'));
    assert.ok(generated.includes('"p"'));
  });

  it('OpenAPI products without constructor parameters should use local endpoint metadata', function () {
    const outputDir = path.join(__dirname, 'output/phase2-no-config');
    const pkgDir = path.join(__dirname, 'fixtures/phase2');
    const mainFilePath = path.join(pkgDir, 'main.dara');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
    check(mainFilePath, outputDir, pkgDir, { pkgDir, ...pkg },
      'import OpenApi;\nextends OpenApi;\ninit() {}');
    const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
    assert.ok(generated.includes('userAgentMetadata_["endpointSource"] = this->_endpoint.empty() ? "u" : "l";'));
    assert.ok(!generated.includes('config.hasEndpoint()'));
  });

  it('OpenAPI products should locate Config by type and escape its identifier', function () {
    const outputDir = path.join(__dirname, 'output/phase2-multi-config');
    const pkgDir = path.join(__dirname, 'fixtures/phase2');
    const mainFilePath = path.join(pkgDir, 'main.dara');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
    check(mainFilePath, outputDir, pkgDir, { pkgDir, ...pkg },
      'import OpenApi;\nextends OpenApi;\ntype @endpoint = string;\ninit(hint: string, template: OpenApi.Config) { super(template); @endpoint = hint; }');
    const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
    const include = fs.readFileSync(path.join(outputDir, 'include/alibabacloud/example.hpp'), 'utf8');
    assert.ok(generated.includes('Client::Client(string &hint, Config &_template)'));
    assert.ok(generated.includes(': OpenApiClient(_template)'));
    const provided = 'string endpointSource_ = this->_endpoint;';
    const assignment = 'this->_endpoint = hint;';
    assert.ok(generated.includes(provided));
    assert.ok(generated.indexOf(provided) < generated.indexOf(assignment));
    assert.ok(generated.includes('this->_endpoint != endpointSource_ ? "l" : "p"'));
    assert.ok(!generated.includes('hint.hasEndpoint()'));
    assert.ok(include.includes('Client(string &hint, AlibabaCloud::OpenApi::Models::Config &_template);'));
  });

  it('OpenAPI products should avoid collisions with userAgentMetadata_ parameters', function () {
    const outputDir = path.join(__dirname, 'output/phase2-metadata-collision');
    const pkgDir = path.join(__dirname, 'fixtures/phase2');
    const mainFilePath = path.join(pkgDir, 'main.dara');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
    check(mainFilePath, outputDir, pkgDir, { pkgDir, ...pkg },
      'import OpenApi;\nextends OpenApi;\ntype @endpoint = string;\ninit(userAgentMetadata_: OpenApi.Config) { super(userAgentMetadata_); @endpoint = userAgentMetadata_.endpoint; }');
    const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
    assert.ok(generated.includes('Client::Client(Config &userAgentMetadata_)'));
    assert.ok(generated.includes('map<string, string> _userAgentMetadata_ ='));
    assert.ok(generated.includes('this->_attributeMap.setKey(_userAgentMetadata_);'));
    assert.ok(!generated.includes('map<string, string> userAgentMetadata_ ='));
    assert.ok(generated.includes('this->_endpoint != endpointSource_'));
  });

  it('OpenAPI products should read endpoint metadata from the Config passed to super', function () {
    const outputDir = path.join(__dirname, 'output/phase2-two-configs');
    const pkgDir = path.join(__dirname, 'fixtures/phase2');
    const mainFilePath = path.join(pkgDir, 'main.dara');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
    check(mainFilePath, outputDir, pkgDir, { pkgDir, ...pkg },
      'import OpenApi;\nextends OpenApi;\ninit(unused: OpenApi.Config, actual: OpenApi.Config) { super(actual); }');
    const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
    assert.ok(generated.includes('Client::Client(Config &unused, Config &actual)'));
    assert.ok(generated.includes(': OpenApiClient(actual)'));
    assert.ok(generated.includes('string endpointSource_ = this->_endpoint;'));
    assert.ok(generated.includes('this->_endpoint != endpointSource_ ? "l" : "p"'));
    assert.ok(!generated.includes('unused.hasEndpoint()'));
  });

  it('OpenAPI constructors should both escape and cast model variables passed to super', function () {
    const outputDir = path.join(__dirname, 'output/phase2-cast');
    const pkgDir = path.join(__dirname, 'fixtures/phase2-cast');
    const mainFilePath = path.join(pkgDir, 'main.dara');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
    const ast = DSL.parse(fs.readFileSync(mainFilePath, 'utf8'), mainFilePath);
    const init = ast.moduleBody.nodes.find(node => node.type === 'init');
    assert.strictEqual(init.initBody.stmts[0].args[0].needCast, true);

    check(mainFilePath, outputDir, path.join(pkgDir, 'expected'), { pkgDir, ...pkg });
    const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
    const include = fs.readFileSync(path.join(outputDir, 'include/alibabacloud/example.hpp'), 'utf8');
    assert.ok(generated.includes('Client::Client(Request &_template): OpenApiClient(_template.toMap())'));
    assert.ok(include.includes('Client(Models::Request &_template);'));
  });

  it('OpenAPI products should keep the ABI project version independent from UA releases', function () {
    const pkgDir = path.join(__dirname, 'fixtures/phase2');
    const mainFilePath = path.join(pkgDir, 'main.dara');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
    const cases = ['alibabacloud/example:2.3.4', 'ecs-20140526:v1.0.0', 'alibabacloud/example:*', null];
    cases.forEach((release, index) => {
      const outputDir = path.join(__dirname, `output/phase2-release-${index}`);
      const generator = new Generator({
        outputDir,
        pkgDir,
        ...pkg,
        header: pkg.cpp.header,
        namespace: pkg.cpp.namespace,
        releases: release === null ? {} : { cpp: release }
      });
      const ast = DSL.parse(fs.readFileSync(mainFilePath, 'utf8'), mainFilePath);
      generator.visit(ast);
      const generated = fs.readFileSync(path.join(outputDir, 'src/Client.cpp'), 'utf8');
      assert.ok(generated.includes('userAgentMetadata_["productVersion"] = DARABONBA_PRODUCT_VERSION;'), release);
      assert.ok(!generated.includes('_setUserAgentMetadata'));
      const cmake = fs.readFileSync(path.join(outputDir, 'CMakeLists.txt'), 'utf8');
      assert.ok(cmake.includes('project(alibabacloud_example VERSION "1.0.0" LANGUAGES CXX)'), release);
      assert.ok(cmake.includes('PRIVATE DARABONBA_PRODUCT_VERSION='));
      assert.strictEqual(fs.readFileSync(path.join(outputDir, 'sdk-version.txt'), 'utf8').trim(), 'u');
      assert.ok(cmake.includes('SOVERSION ${PROJECT_VERSION_MAJOR}'), release);
      assert.ok(cmake.includes('COMPATIBILITY SameMajorVersion'), release);
    });
  });
});
