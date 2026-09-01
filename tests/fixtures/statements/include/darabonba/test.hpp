// This file is auto-generated, don't edit it. Thanks.
#ifndef DARABONBA_TEST_HPP_
#define DARABONBA_TEST_HPP_
#include <darabonba/Core.hpp>
#include <future>
#include <functional>
#include <exception>
using namespace std;
using json = nlohmann::json;
namespace Darabonba
{
  class Client {
    public:

      Client();

      void hello();
      
      std::future<void> helloCallable();
      
      using HelloAsyncHandler = std::function<void(std::exception_ptr)>;
      void helloAsync(HelloAsyncHandler handler);
      static void helloIf();

      static void helloThrow();

      static void helloForBreak();

      static void helloWhile();

      static void helloDeclare();
  };
} // namespace Darabonba
#endif
