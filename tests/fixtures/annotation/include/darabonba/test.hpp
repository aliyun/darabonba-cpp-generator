// This file is auto-generated, don't edit it. Thanks.
#ifndef DARABONBA_TEST_HPP_
#define DARABONBA_TEST_HPP_
#include <darabonba/Core.hpp>
#include <darabonba/testModel.hpp>
#include <future>
#include <functional>
#include <exception>
using namespace std;
using json = nlohmann::json;
namespace Darabonba
{
  class Client {
    public:

    /**
      Init Func
    */
      Client();

      void testAPI();
      
      std::future<void> testAPICallable();
      
      using TestAPIAsyncHandler = std::function<void(std::exception_ptr)>;
      void testAPIAsync(TestAPIAsyncHandler handler);
      /**
        testFunc
      */
      static void testFunc();
    protected:
      string _a;
  };
} // namespace Darabonba
#endif
