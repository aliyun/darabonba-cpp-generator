#include <alibabacloud/Ecs20140526.hpp>
#include <cstdlib>

int main() {
  const char *endpoint = std::getenv("ECS_TEST_ENDPOINT");
  if (!endpoint) return 1;
  AlibabaCloud::OpenApi::Utils::Models::Config config;
  config.setProtocol("http");
  config.setEndpoint(std::string(endpoint));
  config.setRegionId("cn-hangzhou");
  config.setAccessKeyId("example");
  config.setAccessKeySecret("example-secret");
  AlibabaCloud::Ecs20140526::Client client(config);
  AlibabaCloud::Ecs20140526::Models::DescribeRegionsRequest request;
  auto response = client.describeRegions(request);
  return response.getBody().getRequestId() == "local-ecs-test" ? 0 : 1;
}
