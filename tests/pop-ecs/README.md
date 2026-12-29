# ECS endpoint header regression

Run `npm test` at the generator root first. The fixture uses the POP RPC
DescribeRegions DSL with one region mapping and the OpenApi.OpenApiUtil
export. It includes only the declarations needed to parse this product.
The snapshot covers the generated client, including its constructor and API.

For the HTTP test, use real SDK dependencies. Set OPENAPI_CXXFLAGS and OPENAPI_LDFLAGS to the include and link flags for the target OpenAPI Core, Credentials, and Darabonba runtime.

```sh
cd tests/output/pop-ecs
c++ -std=c++11 -Iinclude src/Client.cpp ../../pop-ecs/main.cpp \
  $OPENAPI_CXXFLAGS $OPENAPI_LDFLAGS -o ecs-probe
node ../../pop-ecs/header.js ./ecs-probe
```

The probe sends a signed request with dummy credentials to a loopback server,
checks the decoded request ID and requires exactly one request with `ep=p`.
Repeat with the previous Core, adding `--legacy` immediately after `header.js`
to check the same API call without requiring phase-two metadata.

## Post-generation version regression

Set OPENAPI_CXXFLAGS and OPENAPI_LDFLAGS for the target Core and dependencies. The test compiles the generated client with the same CMake version block.

After generation, run `python3 tests/pop-ecs/release.py` at the repository root. The test stages the product in a temporary directory, changes the package version twice and checks the exact pv on loopback HTTP requests without regenerating the client. Repeat with the legacy Core and `--legacy` to require successful requests without a pv field.
