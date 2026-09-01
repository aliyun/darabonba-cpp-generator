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

      void testAPI2();
      
      std::future<void> testAPI2Callable();
      
      using TestAPI2AsyncHandler = std::function<void(std::exception_ptr)>;
      void testAPI2Async(TestAPI2AsyncHandler handler);
      static void staticFunc();

      /**
        testFunc
      */
      static void testFunc();
    protected:
      vector<string> _a;
  };
} // namespace Darabonba
#endif
