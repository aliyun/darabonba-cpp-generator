#include <darabonba/Core.hpp>
#include <alibabacloud/example.hpp>
#include <alibabacloud/Openapi.hpp>
using namespace std;
using json = nlohmann::json;
using namespace AlibabaCloud::Example::Models;
using OpenApiClient = AlibabaCloud::OpenApi::Client;
namespace AlibabaCloud
{
namespace Example
{

AlibabaCloud::Example::Client::Client(Request &_template): OpenApiClient(_template.toMap()){
  string endpointSource_ = this->_endpoint;
  map<string, string> userAgentMetadata_ = this->_attributeMap.hasKey() ?
      this->_attributeMap.getKey() : map<string, string>();
#ifdef DARABONBA_PRODUCT_VERSION
  userAgentMetadata_["productVersion"] = DARABONBA_PRODUCT_VERSION;
#else
  userAgentMetadata_["productVersion"] = "u";
#endif
  userAgentMetadata_["endpointSource"] = this->_endpoint.empty() ? "u" : (this->_endpoint != endpointSource_ ? "l" : "u");
  this->_attributeMap.setKey(userAgentMetadata_);
}


} // namespace AlibabaCloud
} // namespace Example