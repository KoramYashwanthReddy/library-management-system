# Package Structure

```text
com.yashwanth.librarymanagement
|-- config
|-- common
|   |-- constants
|   |-- enums
|   |-- exception
|   |-- mapper
|   |-- response
|   |-- util
|   `-- validation
|-- documentation
|-- modules
|   `-- auth
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- security
|       |-- service
|       |   `-- impl
|       |-- util
|       `-- validator
|   `-- publisher
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- author
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- iam
|       |-- config
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       `-- validator
|   `-- category
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- book
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- inventory
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- member
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- circulation
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- scheduler
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- reservation
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- scheduler
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- fine
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- scheduler
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- notification
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- event
|       |-- exception
|       |-- listener
|       |-- mapper
|       |-- repository
|       |-- scheduler
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- template
|       |-- util
|       `-- validator
|   `-- report
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- exporter
|       |   |-- csv
|       |   |-- excel
|       |   `-- pdf
|       |-- mapper
|       |-- repository
|       |-- scheduler
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- dashboard
|       |-- analytics
|       |-- cache
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- util
|       `-- validator
|   `-- administration
|       |-- cache
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- audit
|       |-- aspect
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- event
|       |-- exception
|       |-- listener
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|   `-- asset
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- storage
|       |-- util
|       `-- validator
|   `-- branch
|       |-- controller
|       |-- dto
|       |   |-- request
|       |   `-- response
|       |-- entity
|       |-- exception
|       |-- mapper
|       |-- repository
|       |-- service
|       |   `-- impl
|       |-- specification
|       |-- util
|       `-- validator
|-- security
|   |-- config
|   |-- filter
|   |-- handler
|   |-- jwt
|   `-- service
`-- LibraryManagementApplication
```

Each feature under `modules` owns its controllers, DTOs, entities, repositories, services, validation, mapping, and search specifications inside that bounded package.
