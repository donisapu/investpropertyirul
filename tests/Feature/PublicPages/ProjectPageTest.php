<?php

it('answers 404 for a developer project that does not exist', function () {
    $this->withoutVite()->get(route('project.show', 'tidak-ada'))->assertNotFound();
});
