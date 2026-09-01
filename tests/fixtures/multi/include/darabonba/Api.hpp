// This file is auto-generated, don't edit it. Thanks.
#ifndef DARABONBA_API_HPP_
#define DARABONBA_API_HPP_
#include <darabonba/Core.hpp>
#include <darabonba/ApiModel.hpp>
#include <future>
#include <functional>
#include <exception>
using namespace std;
using json = nlohmann::json;
namespace Darabonba
{
namespace Api
{
  class Client {
    public:

      Client();

      int64_t test3();
      
      std::future<int64_t> test3Callable();
      
      using Test3AsyncHandler = std::function<void(std::exception_ptr, int64_t)>;
      void test3Async(Test3AsyncHandler handler);
  };
} // namespace Darabonba
} // namespace Api
#endif
