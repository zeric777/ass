//npm install -D happy-dom

Login:   
    Mock axios.post and check the request body.

    Use userEvent to simulate typing and clicking.

    Use waitFor() to assert asynchronous actions.

Register:
    Mock window.alert.

    Validate form behaviour without calling backend.

Homelist:
    Mock axios.get three times:

        /listings → list of IDs

        /listings/1 → listing 1 details

        /listings/2 → listing 2 details